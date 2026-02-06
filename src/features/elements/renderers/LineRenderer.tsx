import { useCallback, useMemo } from 'react'
import { Line, Group } from 'react-konva'
import { useEditorStore } from '@/stores'
import { getGlobalCompositeOperation } from '@/lib/blendMode'
import { getDropShadows, hasMultipleDropShadows } from '@/lib/gradients'
import type { LineElement } from '../types'
import { useElementDrag } from '../hooks/useElementDrag'

interface LineRendererProps {
  element: LineElement
  isSelected: boolean
}

export function LineRenderer({ element, isSelected: _isSelected }: LineRendererProps) {
  const currentTool = useEditorStore((s) => s.currentTool)
  const select = useEditorStore((s) => s.select)
  const { handleDragEnd } = useElementDrag(element.id)

  // Memoized computed values
  const stroke = element.strokes[0]
  const points = useMemo(
    () => element.points.flatMap((p) => [p.x, p.y]),
    [element.points]
  )
  const globalCompositeOperation = useMemo(
    () => getGlobalCompositeOperation(element.blendMode),
    [element.blendMode]
  )
  const dropShadows = useMemo(() => getDropShadows(element.effects || []), [element.effects])
  const hasMultipleShadows = hasMultipleDropShadows(element.effects || [])

  const handleClick = useCallback(() => {
    if (currentTool === 'select' && !element.locked) {
      select(element.id)
    }
  }, [currentTool, element.locked, element.id, select])

  if (!element.visible) return null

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

      // Appearance
      stroke={stroke?.color || '#000000'}
      strokeWidth={stroke?.width || 1}
      opacity={element.opacity * (stroke?.opacity || 1)}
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
