import { useCallback, useMemo } from 'react'
import { Line, Group } from 'react-konva'
import { useEditorStore } from '@/stores'
import { generateStarPoints } from '@/lib/utils'
import { applyFillToKonva, getDropShadows, hasMultipleDropShadows } from '@/lib/gradients'
import type { StarElement } from '../types'
import { useElementDrag } from '../hooks/useElementDrag'
import { getGlobalCompositeOperation } from '@/lib/blendMode'
interface StarRendererProps {
  element: StarElement
  isSelected: boolean
}

export function StarRenderer({ element, isSelected: _isSelected }: StarRendererProps) {
  const currentTool = useEditorStore((s) => s.currentTool)
  const select = useEditorStore((s) => s.select)
  const { handleDragEnd } = useElementDrag(element.id)

  const handleClick = useCallback(() => {
    if (currentTool === 'select' && !element.locked) {
      select(element.id)
    }
  }, [currentTool, element.locked, element.id, select])

  if (!element.visible) return null

  // Generate star points based on width, height, numPoints, and innerRadius
  const starPoints = useMemo(
    () =>
      generateStarPoints(
        element.width,
        element.height,
        element.numPoints,
        element.innerRadius
      ),
    [element.width, element.height, element.numPoints, element.innerRadius]
  )

  // Convert points to flat array for Konva
  const points = useMemo(
    () => starPoints.flatMap((p) => [p.x, p.y]),
    [starPoints]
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
              closed={true}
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
      closed={true}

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
