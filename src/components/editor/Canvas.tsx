import { useRef, useEffect, useCallback, useState, useMemo } from 'react'
import { Stage, Layer, Rect, Line } from 'react-konva'
import type Konva from 'konva'
import { useEditorStore } from '@/stores'
import { ElementRenderer } from '@/features/elements/renderers/ElementRenderer'
import { MaskedElementRenderer } from '@/features/elements/renderers/MaskedElementRenderer'
import { SelectionBox } from './SelectionBox'
import { AllConnectionWires } from './ConnectionWires'
import { LayoutGridOverlay } from './LayoutGridOverlay'
import { CommentMarkers } from './CommentMarkers'
import { Rulers } from './Rulers'
import { Guides } from './Guides'
import { SnapIndicator } from '../canvas/SnapIndicator'
import { Measurements } from '../canvas/Measurements'
import { ContextMenu } from './ContextMenu'
import { BackgroundBlurOverlay } from './BackgroundBlurOverlay'
import { NoiseOverlay } from './NoiseOverlay'
import { DEFAULT_FILL, DEFAULT_CORNER_RADIUS, DEFAULT_TEXT_STYLE } from '@/features/elements/types'
import type { FrameElement } from '@/features/elements/types'

interface CanvasProps {
  stageRef: React.RefObject<Konva.Stage | null>
}

export function Canvas({ stageRef }: CanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [stageSize, setStageSize] = useState({ width: 800, height: 600 })
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; elementId: string | null } | null>(null)

  // Store
  const elements = useEditorStore((s) => s.elements)
  const rootElementIds = useEditorStore((s) => s.rootElementIds)
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const currentTool = useEditorStore((s) => s.currentTool)
  const zoom = useEditorStore((s) => s.zoom)
  const panX = useEditorStore((s) => s.panX)
  const panY = useEditorStore((s) => s.panY)
  const canvasWidth = useEditorStore((s) => s.canvasWidth)
  const canvasHeight = useEditorStore((s) => s.canvasHeight)
  const backgroundColor = useEditorStore((s) => s.backgroundColor)
  const showGrid = useEditorStore((s) => s.showGrid)
  const gridSize = useEditorStore((s) => s.gridSize)
  const isDrawing = useEditorStore((s) => s.isDrawing)
  const drawStartPoint = useEditorStore((s) => s.drawStartPoint)
  const activePathId = useEditorStore((s) => s.activePathId)
  const pathPreviewPoint = useEditorStore((s) => s.pathPreviewPoint)
  const addComment = useEditorStore((s) => s.addComment)

  const setZoom = useEditorStore((s) => s.setZoom)
  const setTool = useEditorStore((s) => s.setTool)
  const setPan = useEditorStore((s) => s.setPan)
  const panBy = useEditorStore((s) => s.panBy)
  const select = useEditorStore((s) => s.select)
  const clearSelection = useEditorStore((s) => s.clearSelection)
  const addElement = useEditorStore((s) => s.addElement)
  const startDrawing = useEditorStore((s) => s.startDrawing)
  const finishDrawing = useEditorStore((s) => s.finishDrawing)
  const updateElement = useEditorStore((s) => s.updateElement)
  const startPath = useEditorStore((s) => s.startPath)
  const addPointToPath = useEditorStore((s) => s.addPointToPath)
  const closePath = useEditorStore((s) => s.closePath)
  const setPathPreviewPoint = useEditorStore((s) => s.setPathPreviewPoint)
  const importSVG = useEditorStore((s) => s.importSVG)

  // Track drawing element
  const [drawingElementId, setDrawingElementId] = useState<string | null>(null)

  // Resize observer
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const updateSize = () => {
      setStageSize({
        width: container.clientWidth,
        height: container.clientHeight,
      })
    }

    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(container)

    return () => observer.disconnect()
  }, [])

  // Center canvas initially
  useEffect(() => {
    const centerX = (stageSize.width - canvasWidth * zoom) / 2
    const centerY = (stageSize.height - canvasHeight * zoom) / 2
    setPan(centerX, centerY)
  }, [stageSize.width, stageSize.height])

  // Get root elements sorted by order
  const rootElements = rootElementIds
    .map((id) => elements[id])
    .filter(Boolean)
    .sort((a, b) => a.order - b.order)

  // Separate masked and non-masked elements
  const { regularElements, maskedElements, masks } = useMemo(() => {
    const regular: typeof rootElements = []
    const masked: typeof rootElements = []
    const maskMap: Record<string, typeof rootElements[0]> = {}

    // First pass: collect masks
    for (const el of rootElements) {
      if (el.isMask) {
        maskMap[el.id] = el
      }
    }

    // Second pass: separate regular and masked elements
    for (const el of rootElements) {
      if (el.isMask) {
        // Skip masks from regular rendering (they're used for clipping)
        continue
      }
      if (el.maskId && maskMap[el.maskId]) {
        masked.push(el)
      } else {
        regular.push(el)
      }
    }

    return { regularElements: regular, maskedElements: masked, masks: maskMap }
  }, [rootElements])

  // Get canvas coordinates from stage event
  const getCanvasPoint = useCallback(
    (_e: Konva.KonvaEventObject<MouseEvent>) => {
      const stage = stageRef.current
      if (!stage) return { x: 0, y: 0 }

      const pos = stage.getPointerPosition()
      if (!pos) return { x: 0, y: 0 }

      return {
        x: (pos.x - panX) / zoom,
        y: (pos.y - panY) / zoom,
      }
    },
    [zoom, panX, panY]
  )

  // Mouse handlers
  const handleMouseDown = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      const point = getCanvasPoint(e)

      // Hand tool - start panning
      if (currentTool === 'hand') {
        return
      }

      // Pen tool
      if (currentTool === 'pen') {
        if (!activePathId) {
          // Start new path
          const newPathId = startPath(point)
          select(newPathId)
        } else {
          // Add point to existing path
          const pathElement = elements[activePathId]
          if (pathElement && pathElement.type === 'path' && pathElement.points.length > 0) {
            // Check if clicking on first point to close path
            const firstPoint = pathElement.points[0]
            const firstPointAbsolute = {
              x: pathElement.x + firstPoint.x,
              y: pathElement.y + firstPoint.y,
            }
            const distance = Math.sqrt(
              Math.pow(point.x - firstPointAbsolute.x, 2) + Math.pow(point.y - firstPointAbsolute.y, 2)
            )

            if (distance < 10 / zoom) {
              // Close path
              closePath()
            } else {
              // Add new point
              addPointToPath(point)
            }
          }
        }
        return
      }

      // Drawing tools
      if (['rectangle', 'ellipse', 'frame', 'line', 'polygon', 'star', 'arc', 'text'].includes(currentTool)) {
        startDrawing(point)

        // Create element immediately
        const elementType = currentTool === 'frame' ? 'frame' : currentTool
        const newId = addElement({
          type: elementType as 'rectangle' | 'ellipse' | 'frame' | 'line' | 'polygon' | 'star' | 'arc' | 'text',
          name: `${elementType.charAt(0).toUpperCase() + elementType.slice(1)} ${rootElementIds.length + 1}`,
          x: point.x,
          y: point.y,
          width: elementType === 'text' ? 200 : 0,
          height: elementType === 'text' ? 50 : 0,
          rotation: 0,
          scaleX: 1,
          scaleY: 1,
          lockAspectRatio: false,
          parentId: null,
          visible: true,
          locked: false,
          opacity: 1,
          blendMode: 'normal',
          fills: elementType === 'line' ? [] : elementType === 'text' ? [{ type: 'solid', color: '#000000', opacity: 1 }] : [{ ...DEFAULT_FILL }],
          strokes: elementType === 'line' ? [{ color: '#000000', width: 2, opacity: 1, align: 'center', cap: 'round', join: 'round' }] : [],
          effects: [],
          ...(elementType === 'rectangle' || elementType === 'frame'
            ? { cornerRadius: { ...DEFAULT_CORNER_RADIUS } }
            : {}),
          ...(elementType === 'frame' ? { clipContent: true } : {}),
          ...(elementType === 'line' ? { points: [{ x: 0, y: 0 }, { x: 0, y: 0 }] } : {}),
          ...(elementType === 'polygon' ? { points: [], closed: true, sides: 6 } : {}),
          ...(elementType === 'star' ? { points: [], numPoints: 5, innerRadius: 0.5 } : {}),
          ...(elementType === 'arc' ? { startAngle: 0, endAngle: 270, innerRadius: 0 } : {}),
          ...(elementType === 'text' ? { text: 'Text', textStyle: { ...DEFAULT_TEXT_STYLE }, autoWidth: true, autoHeight: true } : {}),
        })

        setDrawingElementId(newId)
        select(newId)

        // For text, finish drawing immediately (no drag needed)
        if (elementType === 'text') {
          finishDrawing()
          setDrawingElementId(null)
        }

        return
      }

      // Comment tool - add comment at clicked position
      if (currentTool === 'comment') {
        const content = window.prompt('Введите комментарий:')
        if (content && content.trim()) {
          addComment(point.x, point.y, content.trim())
          setTool('select') // Switch back to select tool
        }
        return
      }

      // Select tool - clicked on empty space
      if (currentTool === 'select' && e.target === e.target.getStage()) {
        clearSelection()
      }
    },
    [currentTool, getCanvasPoint, startDrawing, addElement, addComment, setTool, select, clearSelection, rootElementIds.length]
  )

  const handleMouseMove = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      const stage = stageRef.current
      if (!stage) return

      // Panning with hand tool or middle mouse
      if (currentTool === 'hand' && e.evt.buttons === 1) {
        panBy(e.evt.movementX, e.evt.movementY)
        return
      }

      // Pen tool preview
      if (currentTool === 'pen' && activePathId) {
        const point = getCanvasPoint(e)
        setPathPreviewPoint(point)
        return
      }

      // Drawing
      if (isDrawing && drawStartPoint && drawingElementId) {
        const point = getCanvasPoint(e)
        const element = elements[drawingElementId]

        if (element && element.type === 'line') {
          // For line: update second point
          updateElement(drawingElementId, {
            points: [{ x: 0, y: 0 }, { x: point.x - drawStartPoint.x, y: point.y - drawStartPoint.y }],
          })
        } else {
          // For rectangle/ellipse/frame/polygon: update dimensions
          const width = point.x - drawStartPoint.x
          const height = point.y - drawStartPoint.y

          // Handle negative dimensions
          const x = width < 0 ? point.x : drawStartPoint.x
          const y = height < 0 ? point.y : drawStartPoint.y

          updateElement(drawingElementId, {
            x,
            y,
            width: Math.abs(width),
            height: Math.abs(height),
          })
        }
      }
    },
    [currentTool, isDrawing, drawStartPoint, drawingElementId, getCanvasPoint, panBy, updateElement]
  )

  const handleMouseUp = useCallback(() => {
    if (isDrawing) {
      finishDrawing()
      setDrawingElementId(null)
    }
  }, [isDrawing, finishDrawing])

  // Wheel handler for zoom
  const handleWheel = useCallback(
    (e: Konva.KonvaEventObject<WheelEvent>) => {
      e.evt.preventDefault()

      const stage = stageRef.current
      if (!stage) return

      // Zoom with Ctrl/Cmd + wheel
      if (e.evt.ctrlKey || e.evt.metaKey) {
        const oldZoom = zoom
        const pointer = stage.getPointerPosition()
        if (!pointer) return

        const mousePointTo = {
          x: (pointer.x - panX) / oldZoom,
          y: (pointer.y - panY) / oldZoom,
        }

        const direction = e.evt.deltaY > 0 ? -1 : 1
        const newZoom = Math.min(Math.max(oldZoom * (1 + direction * 0.1), 0.1), 10)

        const newPos = {
          x: pointer.x - mousePointTo.x * newZoom,
          y: pointer.y - mousePointTo.y * newZoom,
        }

        setZoom(newZoom)
        setPan(newPos.x, newPos.y)
      } else {
        // Pan with wheel
        panBy(-e.evt.deltaX, -e.evt.deltaY)
      }
    },
    [zoom, panX, panY, setZoom, setPan, panBy]
  )

  // Drag & Drop handlers
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()

      const files = Array.from(e.dataTransfer.files)

      // Get drop position relative to canvas
      const containerRect = containerRef.current?.getBoundingClientRect()
      if (!containerRect) return

      const dropX = e.clientX - containerRect.left
      const dropY = e.clientY - containerRect.top

      // Convert to canvas coordinates
      const canvasX = (dropX - panX) / zoom
      const canvasY = (dropY - panY) / zoom

      // Handle SVG files
      const svgFiles = files.filter(
        (file) => file.type === 'image/svg+xml' || file.name.endsWith('.svg')
      )

      svgFiles.forEach((file) => {
        const reader = new FileReader()
        reader.onload = (event) => {
          const svgContent = event.target?.result as string
          if (!svgContent) return
          importSVG(svgContent, { x: canvasX, y: canvasY })
        }
        reader.readAsText(file)
      })

      // Handle image files (PNG, JPG, etc.)
      const imageFiles = files.filter((file) =>
        file.type.match(/^image\/(png|jpeg|jpg|gif|webp)/)
      )

      // Process each image file
      imageFiles.forEach((file, index) => {
        const reader = new FileReader()
        reader.onload = (event) => {
          const dataURL = event.target?.result as string
          if (!dataURL) return

          // Create a temporary image to get dimensions
          const img = new window.Image()
          img.onload = () => {
            // Create ImageElement
            addElement({
              type: 'image',
              name: file.name,
              x: canvasX + index * 20,
              y: canvasY + index * 20,
              width: img.width,
              height: img.height,
              rotation: 0,
              scaleX: 1,
              scaleY: 1,
              lockAspectRatio: true,  // Images should lock aspect ratio by default
              parentId: null,
              visible: true,
              locked: false,
              opacity: 1,
              blendMode: 'normal',
              fills: [],
              strokes: [],
              effects: [],
              src: dataURL,
              originalWidth: img.width,
              originalHeight: img.height,
            } as any)
          }
          img.src = dataURL
        }
        reader.readAsDataURL(file)
      })
    },
    [addElement, importSVG, panX, panY, zoom]
  )

  // Context menu handler
  const handleContextMenu = useCallback(
    (e: any) => {
      e.evt.preventDefault()

      // Get clicked element
      const target = e.target
      const clickedElement = target.attrs?.id

      // Only show menu if clicked on an element (not background)
      if (clickedElement && elements[clickedElement]) {
        const stage = e.target.getStage()
        const pointerPosition = stage.getPointerPosition()

        if (pointerPosition) {
          setContextMenu({
            x: pointerPosition.x,
            y: pointerPosition.y,
            elementId: clickedElement,
          })

          // Select the element if not already selected
          if (!selectedIds.includes(clickedElement)) {
            select(clickedElement)
          }
        }
      }
    },
    [elements, selectedIds, select]
  )

  // Grid lines
  const gridLines = []
  if (showGrid && zoom > 0.3) {
    const scaledGridSize = gridSize * zoom
    const startX = (panX % scaledGridSize) - scaledGridSize
    const startY = (panY % scaledGridSize) - scaledGridSize

    for (let x = startX; x < stageSize.width + scaledGridSize; x += scaledGridSize) {
      gridLines.push(
        <Line
          key={`v-${x}`}
          points={[x, 0, x, stageSize.height]}
          stroke="#E5E5E5"
          strokeWidth={1}
          listening={false}
        />
      )
    }

    for (let y = startY; y < stageSize.height + scaledGridSize; y += scaledGridSize) {
      gridLines.push(
        <Line
          key={`h-${y}`}
          points={[0, y, stageSize.width, y]}
          stroke="#E5E5E5"
          strokeWidth={1}
          listening={false}
        />
      )
    }
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full"
      style={{
        cursor:
          currentTool === 'hand'
            ? 'grab'
            : ['rectangle', 'ellipse', 'frame', 'line', 'polygon', 'text', 'star', 'arc', 'pen'].includes(currentTool)
              ? 'crosshair'
              : 'default',
      }}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <Stage
        ref={stageRef}
        width={stageSize.width}
        height={stageSize.height}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
        onContextMenu={handleContextMenu}
      >
        {/* Grid layer */}
        <Layer listening={false}>{gridLines}</Layer>

        {/* Canvas background & elements */}
        <Layer
          x={panX}
          y={panY}
          scaleX={zoom}
          scaleY={zoom}
        >
          {/* Canvas background */}
          <Rect
            x={0}
            y={0}
            width={canvasWidth}
            height={canvasHeight}
            fill={backgroundColor}
            shadowColor="black"
            shadowBlur={20}
            shadowOpacity={0.1}
            shadowOffsetX={0}
            shadowOffsetY={4}
            listening={false}
          />

          {/* Regular Elements (no mask) */}
          {regularElements.map((element) => (
            <ElementRenderer
              key={element.id}
              element={element}
              isSelected={selectedIds.includes(element.id)}
            />
          ))}

          {/* Masked Elements */}
          {maskedElements.map((element) => {
            const maskElement = masks[element.maskId!]
            if (!maskElement) return null
            return (
              <MaskedElementRenderer
                key={element.id}
                element={element}
                maskElement={maskElement}
                isSelected={selectedIds.includes(element.id)}
              />
            )
          })}

          {/* Layout Grid Overlays for frames */}
          {regularElements
            .filter((el): el is FrameElement => el.type === 'frame' && !!(el as FrameElement).layoutGrids?.length)
            .map((frame) => (
              <LayoutGridOverlay key={`grid-${frame.id}`} frame={frame} />
            ))}

          {/* Prototype Connection Wires */}
          <AllConnectionWires />

          {/* Comment Markers */}
          <CommentMarkers zoom={zoom} />

          {/* Pen tool preview line */}
          {currentTool === 'pen' && activePathId && pathPreviewPoint && (() => {
            const pathElement = elements[activePathId]
            if (!pathElement || pathElement.type !== 'path' || pathElement.points.length === 0) {
              return null
            }

            const lastPoint = pathElement.points[pathElement.points.length - 1]
            const lastPointAbsolute = {
              x: pathElement.x + lastPoint.x,
              y: pathElement.y + lastPoint.y,
            }

            return (
              <Line
                points={[
                  lastPointAbsolute.x,
                  lastPointAbsolute.y,
                  pathPreviewPoint.x,
                  pathPreviewPoint.y,
                ]}
                stroke="#0066FF"
                strokeWidth={1}
                dash={[4, 4]}
                listening={false}
              />
            )
          })()}
        </Layer>

        {/* Guides layer (no transform, guides calculate their own position) */}
        <Layer listening={true}>
          <Guides />
        </Layer>

        {/* Snap indicator (shows red line when snapping) */}
        <SnapIndicator />

        {/* Measurements (shows distances between elements on Alt + Hover) */}
        <Measurements />

        {/* Selection layer */}
        <Layer
          x={panX}
          y={panY}
          scaleX={zoom}
          scaleY={zoom}
        >
          <SelectionBox />
        </Layer>
      </Stage>

      {/* Background Blur Overlay (CSS backdrop-filter) */}
      <BackgroundBlurOverlay />

      {/* Noise Overlay */}
      <NoiseOverlay />

      {/* Rulers */}
      <Rulers containerWidth={stageSize.width} containerHeight={stageSize.height} />

      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          elementId={contextMenu.elementId}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  )
}
