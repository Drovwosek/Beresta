import { useCallback, useMemo } from 'react'
import { Line, Group } from 'react-konva'
import { useEditorStore } from '@/stores'
import { generatePolygonPoints } from '@/lib/utils'
import { applyFillToKonva, getDropShadows, hasMultipleDropShadows } from '@/lib/gradients'
import type { PolygonElement } from '../types'
import { useElementDrag } from '../hooks/useElementDrag'
import { getGlobalCompositeOperation } from '@/lib/blendMode'
interface PolygonRendererProps {
  element: PolygonElement
  isSelected: boolean
}

export function PolygonRenderer({ element, isSelected: _isSelected }: PolygonRendererProps) {
  const currentTool = useEditorStore((s) => s.currentTool)
  const select = useEditorStore((s) => s.select)
  const { handleDragEnd } = useElementDrag(element.id)

  const handleClick = useCallback(() => {
    if (currentTool === 'select' && !element.locked) {
      select(element.id)
    }
  }, [currentTool, element.locked, element.id, select])

  if (!element.visible) return null

  // Generate polygon points based on width, height, and sides
  const polygonPoints = useMemo(
    () => generatePolygonPoints(element.width, element.height, element.sides),
    [element.width, element.height, element.sides]
  )

  // Convert points to flat array for Konva
  const points = useMemo(
    () => polygonPoints.flatMap((p) => [p.x, p.y]),
    [polygonPoints]
  )

  // Memoized fill props and stroke
  const fillProps = useMemo(() => applyFillToKonva(element), [element])
  const stroke = element.strokes[0]
  const globalCompositeOperation = useMemo(
    () => getGlobalCompositeOperation(element.blendMode),
    [element.blendMode]
  )
  const dropShadows = useMemo(() => getDropShadows(element.effects || []), [element.effects])
  const hasMultipleShadows = hasMultipleDropShadows(element.effects || [])

  const isDraggable = currentTool === 'select' && !element.locked

  // Multiple shadows
  if (hasMultipleShadows) {
    return (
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
            <Line
              key={index}
              points={points}
              closed={element.closed}
              {...(isLast ? fillProps : { fill: 'transparent' })}
              stroke={isLast ? stroke?.color : undefined}
              strokeWidth={isLast ? stroke?.width || 0 : 0}
              strokeEnabled={isLast && !!stroke}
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
    )
  }

  // Single/no shadow
  return (
    <Line
      // Transform
      x={element.x}
      y={element.y}
      points={points}
      rotation={element.rotation}
      scaleX={element.scaleX}
      scaleY={element.scaleY}
      closed={element.closed}

      // Appearance
      {...fillProps}
      stroke={stroke?.color}
      strokeWidth={stroke?.width || 0}
      strokeEnabled={!!stroke}
      dash={stroke?.dash}
      lineCap={stroke?.cap || 'round'}
      lineJoin={stroke?.join || 'round'}
      globalCompositeOperation={globalCompositeOperation}

      // Interaction
      onClick={handleClick}
      onTap={handleClick}
      draggable={isDraggable}
      onDragEnd={handleDragEnd}

      // Selection
      listening={!element.locked}
    />
  )
}
