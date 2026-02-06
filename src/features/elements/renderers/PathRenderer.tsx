import { useCallback, useMemo, useState } from 'react'
import { Path, Circle, Line, Group } from 'react-konva'
import { useEditorStore } from '@/stores'
import { applyFillToKonva, getDropShadows, hasMultipleDropShadows } from '@/lib/gradients'
import { getGlobalCompositeOperation } from '@/lib/blendMode'
import { generateSVGPath } from '@/lib/vectorMath'
import type { PathElement } from '../types'
import { useElementDrag } from '../hooks/useElementDrag'

interface PathRendererProps {
  element: PathElement
  isSelected: boolean
}

export function PathRenderer({ element, isSelected }: PathRendererProps) {
  const currentTool = useEditorStore((s) => s.currentTool)
  const activePathId = useEditorStore((s) => s.activePathId)
  const selectedAnchorIndex = useEditorStore((s) => s.selectedAnchorIndex)
  const zoom = useEditorStore((s) => s.zoom)
  const panX = useEditorStore((s) => s.panX)
  const panY = useEditorStore((s) => s.panY)
  const select = useEditorStore((s) => s.select)
  const toggleSelection = useEditorStore((s) => s.toggleSelection)
  const selectAnchorPoint = useEditorStore((s) => s.selectAnchorPoint)
  const moveAnchorPoint = useEditorStore((s) => s.moveAnchorPoint)
  const updateControlPoint = useEditorStore((s) => s.updateControlPoint)
  const addAnchorPoint = useEditorStore((s) => s.addAnchorPoint)
  const convertAnchorPoint = useEditorStore((s) => s.convertAnchorPoint)
  const bendSegment = useEditorStore((s) => s.bendSegment)
  const { handleDragEnd } = useElementDrag(element.id)

  const [hoveredSegmentIndex, setHoveredSegmentIndex] = useState<number | null>(null)
  const [bendingSegmentIndex, setBendingSegmentIndex] = useState<number | null>(null)

  const isDrawing = activePathId === element.id
  const isEditable = isSelected && currentTool === 'select' && !isDrawing
  const isBendMode = isSelected && currentTool === 'bend' && !isDrawing

  // Generate SVG path data
  const pathData = useMemo(() => {
    return generateSVGPath(element)
  }, [element.points, element.controlPoints, element.closed])

  // Get fill and stroke props
  const fillProps = useMemo(() => applyFillToKonva(element), [element.fills])
  const stroke = element.strokes[0]

  // Memoized blend mode
  const globalCompositeOperation = useMemo(
    () => getGlobalCompositeOperation(element.blendMode),
    [element.blendMode]
  )

  const dropShadows = useMemo(() => getDropShadows(element.effects || []), [element.effects])
  const hasMultipleShadows = hasMultipleDropShadows(element.effects || [])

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

  const isDraggable = currentTool === 'select' && !element.locked && !isDrawing

  return (
    <Group>
      {/* Main path - multiple shadows */}
      {hasMultipleShadows ? (
        <Group
          x={element.x}
          y={element.y}
          rotation={element.rotation}
          scaleX={element.scaleX}
          scaleY={element.scaleY}
          draggable={isDraggable}
          onClick={handleClick}
          onTap={handleClick}
          onDragEnd={handleDragEnd}
          globalCompositeOperation={globalCompositeOperation}
        >
          {dropShadows.map((shadow, index) => {
            const isLast = index === dropShadows.length - 1
            return (
              <Path
                key={index}
                data={pathData}
                {...(isLast ? fillProps : {})}
                fill={isLast && element.closed ? fillProps.fill : undefined}
                stroke={isLast ? stroke?.color || '#000000' : 'transparent'}
                strokeWidth={isLast ? stroke?.width || 1 : 0}
                opacity={isLast ? element.opacity * (stroke?.opacity || 1) : 0}
                dash={isLast ? stroke?.dash : undefined}
                lineCap={stroke?.cap || 'round'}
                lineJoin={stroke?.join || 'round'}
                shadowEnabled={true}
                shadowOffsetX={shadow.offsetX}
                shadowOffsetY={shadow.offsetY}
                shadowBlur={shadow.blur}
                shadowColor={shadow.color}
                shadowOpacity={shadow.opacity}
                listening={false}
              />
            )
          })}
        </Group>
      ) : (
        <Path
          x={element.x}
          y={element.y}
          data={pathData}
          rotation={element.rotation}
          scaleX={element.scaleX}
          scaleY={element.scaleY}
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
          draggable={isDraggable}
          onDragEnd={handleDragEnd}
          listening={!element.locked && !isDrawing}
        />
      )}

      {/* Segment lines for adding anchor points or bending (when editable or bend mode) */}
      {(isEditable || isBendMode) &&
        element.points.map((point, index) => {
          const nextIndex = index + 1
          if (nextIndex >= element.points.length && !element.closed) return null

          const nextPoint = element.closed && nextIndex >= element.points.length
            ? element.points[0]
            : element.points[nextIndex]

          if (!nextPoint) return null

          const segmentIndex = index

          return (
            <Line
              key={`segment-${index}`}
              points={[
                element.x + point.x,
                element.y + point.y,
                element.x + nextPoint.x,
                element.y + nextPoint.y,
              ]}
              stroke="transparent"
              strokeWidth={10 / zoom}
              hitStrokeWidth={10 / zoom}
              onMouseEnter={() => setHoveredSegmentIndex(segmentIndex)}
              onMouseLeave={() => setHoveredSegmentIndex(null)}
              onClick={(e) => {
                if (isBendMode) return // Bend mode uses drag, not click

                e.cancelBubble = true
                const stage = e.target.getStage()
                if (!stage) return

                const pos = stage.getPointerPosition()
                if (!pos) return

                // Convert to canvas coordinates
                const canvasPos = {
                  x: (pos.x - element.x * zoom) / zoom,
                  y: (pos.y - element.y * zoom) / zoom,
                }

                addAnchorPoint(element.id, segmentIndex, canvasPos)
                setHoveredSegmentIndex(null)
              }}
              onDragStart={(e) => {
                if (!isBendMode) return
                e.cancelBubble = true
                setBendingSegmentIndex(segmentIndex)
              }}
              onDragMove={(e) => {
                if (!isBendMode || bendingSegmentIndex !== segmentIndex) return
                e.cancelBubble = true
              }}
              onDragEnd={(e) => {
                if (!isBendMode || bendingSegmentIndex !== segmentIndex) return
                e.cancelBubble = true

                const stage = e.target.getStage()
                if (!stage) return

                const pos = stage.getPointerPosition()
                if (!pos) return

                const canvasPos = {
                  x: (pos.x - panX) / zoom,
                  y: (pos.y - panY) / zoom,
                }

                bendSegment(element.id, segmentIndex, canvasPos)
                setBendingSegmentIndex(null)
                setHoveredSegmentIndex(null)
              }}
              draggable={isBendMode && !element.locked}
              listening={!element.locked}
            />
          )
        })}

      {/* Hover preview on segments */}
      {(isEditable || isBendMode) && hoveredSegmentIndex !== null && (() => {
        const segmentIndex = hoveredSegmentIndex
        const point1 = element.points[segmentIndex]
        const point2 = element.closed && segmentIndex + 1 >= element.points.length
          ? element.points[0]
          : element.points[segmentIndex + 1]

        if (!point1 || !point2) return null

        const midX = (point1.x + point2.x) / 2
        const midY = (point1.y + point2.y) / 2

        return (
          <Circle
            x={element.x + midX}
            y={element.y + midY}
            radius={isBendMode ? 6 / zoom : 4 / zoom}
            fill={isBendMode ? '#0066FF' : '#FFFFFF'}
            stroke={isBendMode ? '#FFFFFF' : '#0066FF'}
            strokeWidth={2 / zoom}
            listening={false}
            opacity={isBendMode ? 0.8 : 0.7}
          />
        )
      })()}

      {/* Anchor points (when drawing or selected) */}
      {(isDrawing || isEditable) &&
        element.points.map((point, index) => {
          const isSelectedAnchor = selectedAnchorIndex === index
          const cp = element.controlPoints[index]
          const currentType = cp?.type || 'corner'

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
              onDblClick={(e) => {
                e.cancelBubble = true
                if (!isDrawing && !element.locked) {
                  // Toggle between corner and smooth
                  const newType = currentType === 'corner' ? 'smooth' : 'corner'
                  convertAnchorPoint(element.id, index, newType)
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
