import { useCallback, useMemo } from 'react'
import { Path, Circle, Line, Group } from 'react-konva'
import { useEditorStore } from '@/stores'
import { applyFillToKonva } from '@/lib/gradients'
import { generateSVGPath } from '@/lib/vectorMath'
import type { PathElement } from '../types'

interface PathRendererProps {
  element: PathElement
  isSelected: boolean
}

export function PathRenderer({ element, isSelected }: PathRendererProps) {
  const currentTool = useEditorStore((s) => s.currentTool)
  const activePathId = useEditorStore((s) => s.activePathId)
  const selectedAnchorIndex = useEditorStore((s) => s.selectedAnchorIndex)
  const zoom = useEditorStore((s) => s.zoom)
  const updateElement = useEditorStore((s) => s.updateElement)
  const select = useEditorStore((s) => s.select)
  const toggleSelection = useEditorStore((s) => s.toggleSelection)
  const selectAnchorPoint = useEditorStore((s) => s.selectAnchorPoint)
  const moveAnchorPoint = useEditorStore((s) => s.moveAnchorPoint)
  const updateControlPoint = useEditorStore((s) => s.updateControlPoint)

  const isDrawing = activePathId === element.id
  const isEditable = isSelected && currentTool === 'select' && !isDrawing

  // Generate SVG path data
  const pathData = useMemo(() => {
    return generateSVGPath(element)
  }, [element.points, element.controlPoints, element.closed])

  // Get fill and stroke props
  const fillProps = useMemo(() => applyFillToKonva(element), [element.fills])
  const stroke = element.strokes[0]

  // Blend mode
  const blendModeMap: Record<string, GlobalCompositeOperation> = {
    normal: 'source-over',
    multiply: 'multiply',
    screen: 'screen',
    overlay: 'overlay',
    darken: 'darken',
    lighten: 'lighten',
  }
  const globalCompositeOperation = blendModeMap[element.blendMode] || 'source-over'

  const handleClick = useCallback(
    (e: any) => {
      if (currentTool === 'select' && !element.locked) {
        const isMultiSelect = e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey
        if (isMultiSelect) {
          toggleSelection(element.id)
        } else {
          select(element.id)
        }
      }
    },
    [currentTool, element.locked, element.id, select, toggleSelection]
  )

  const handleDragEnd = useCallback(
    (e: any) => {
      if (element.locked) return
      updateElement(element.id, {
        x: e.target.x(),
        y: e.target.y(),
      })
    },
    [element.id, element.locked, updateElement]
  )

  const handleAnchorDragMove = useCallback(
    (index: number, e: any) => {
      if (element.locked) return
      const newPos = {
        x: e.target.x(),
        y: e.target.y(),
      }
      moveAnchorPoint(element.id, index, newPos)
    },
    [element.id, element.locked, moveAnchorPoint]
  )

  const handleControlPointDragMove = useCallback(
    (anchorIndex: number, handle: 'cp1' | 'cp2', e: any) => {
      if (element.locked) return
      const newPos = {
        x: e.target.x(),
        y: e.target.y(),
      }
      updateControlPoint(element.id, anchorIndex, handle, newPos)
    },
    [element.id, element.locked, updateControlPoint]
  )

  if (!element.visible) return null

  return (
    <Group>
      {/* Main path */}
      <Path
        x={element.x}
        y={element.y}
        data={pathData}
        rotation={element.rotation}
        {...fillProps}
        fill={element.closed ? fillProps.fill : undefined}
        stroke={stroke?.color || '#000000'}
        strokeWidth={stroke?.width || 1}
        opacity={element.opacity * (stroke?.opacity || 1)}
        dash={stroke?.dash}
        lineCap={stroke?.cap || 'round'}
        lineJoin={stroke?.join || 'round'}
        globalCompositeOperation={globalCompositeOperation}
        onClick={handleClick}
        onTap={handleClick}
        draggable={currentTool === 'select' && !element.locked && !isDrawing}
        onDragEnd={handleDragEnd}
        listening={!element.locked && !isDrawing}
      />

      {/* Anchor points (when drawing or selected) */}
      {(isDrawing || isEditable) &&
        element.points.map((point, index) => {
          const isSelectedAnchor = selectedAnchorIndex === index
          return (
            <Circle
              key={`anchor-${index}`}
              x={element.x + point.x}
              y={element.y + point.y}
              radius={isSelectedAnchor ? 6 / zoom : 5 / zoom}
              fill={isSelectedAnchor ? '#0066FF' : '#FFFFFF'}
              stroke={isSelectedAnchor ? '#FFFFFF' : '#0066FF'}
              strokeWidth={2 / zoom}
              onClick={(e) => {
                e.cancelBubble = true
                if (!isDrawing) {
                  selectAnchorPoint(index)
                }
              }}
              draggable={!isDrawing && !element.locked}
              onDragMove={(e) => handleAnchorDragMove(index, e)}
              listening={!element.locked}
            />
          )
        })}

      {/* Control handles (when anchor point selected) */}
      {isEditable &&
        selectedAnchorIndex !== null &&
        element.controlPoints[selectedAnchorIndex] &&
        (() => {
          const cp = element.controlPoints[selectedAnchorIndex]
          const anchor = element.points[selectedAnchorIndex]
          return (
            <>
              {/* CP1 handle */}
              {cp.cp1 && (
                <>
                  <Line
                    points={[
                      element.x + anchor.x,
                      element.y + anchor.y,
                      element.x + cp.cp1.x,
                      element.y + cp.cp1.y,
                    ]}
                    stroke="#0066FF"
                    strokeWidth={1 / zoom}
                    dash={[4 / zoom, 4 / zoom]}
                    listening={false}
                  />
                  <Circle
                    x={element.x + cp.cp1.x}
                    y={element.y + cp.cp1.y}
                    radius={4 / zoom}
                    fill="#0066FF"
                    stroke="#FFFFFF"
                    strokeWidth={1 / zoom}
                    draggable={!element.locked}
                    onDragMove={(e) => handleControlPointDragMove(selectedAnchorIndex, 'cp1', e)}
                    listening={!element.locked}
                  />
                </>
              )}

              {/* CP2 handle */}
              {cp.cp2 && (
                <>
                  <Line
                    points={[
                      element.x + anchor.x,
                      element.y + anchor.y,
                      element.x + cp.cp2.x,
                      element.y + cp.cp2.y,
                    ]}
                    stroke="#0066FF"
                    strokeWidth={1 / zoom}
                    dash={[4 / zoom, 4 / zoom]}
                    listening={false}
                  />
                  <Circle
                    x={element.x + cp.cp2.x}
                    y={element.y + cp.cp2.y}
                    radius={4 / zoom}
                    fill="#0066FF"
                    stroke="#FFFFFF"
                    strokeWidth={1 / zoom}
                    draggable={!element.locked}
                    onDragMove={(e) => handleControlPointDragMove(selectedAnchorIndex, 'cp2', e)}
                    listening={!element.locked}
                  />
                </>
              )}
            </>
          )
        })()}
    </Group>
  )
}
