import { useCallback, useMemo } from 'react'
import { Line } from 'react-konva'
import { useEditorStore } from '@/stores'
import { generateStarPoints } from '@/lib/utils'
import type { StarElement } from '../types'

interface StarRendererProps {
  element: StarElement
  isSelected: boolean
}

export function StarRenderer({ element, isSelected }: StarRendererProps) {
  const currentTool = useEditorStore((s) => s.currentTool)
  const updateElement = useEditorStore((s) => s.updateElement)
  const select = useEditorStore((s) => s.select)

  const handleClick = useCallback(() => {
    if (currentTool === 'select' && !element.locked) {
      select(element.id)
    }
  }, [currentTool, element.locked, element.id, select])

  const handleDragEnd = useCallback(
    (e: any) => {
      const node = e.target
      updateElement(element.id, {
        x: node.x(),
        y: node.y(),
      })
    },
    [element.id, updateElement]
  )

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
  const points = starPoints.flatMap((p) => [p.x, p.y])

  // Get fill and stroke
  const fill = element.fills[0]
  const stroke = element.strokes[0]

  return (
    <Line
      // Transform
      x={element.x}
      y={element.y}
      points={points}
      rotation={element.rotation}
      closed={true}

      // Appearance
      fill={fill?.type === 'solid' ? fill.color : undefined}
      fillEnabled={!!fill}
      opacity={element.opacity * (fill?.opacity || 1)}

      stroke={stroke?.color}
      strokeWidth={stroke?.width || 0}
      strokeEnabled={!!stroke}
      lineCap={stroke?.cap || 'round'}
      lineJoin={stroke?.join || 'round'}

      // Interaction
      onClick={handleClick}
      onTap={handleClick}
      draggable={currentTool === 'select' && !element.locked}
      onDragEnd={handleDragEnd}

      // Selection
      listening={!element.locked}
    />
  )
}
