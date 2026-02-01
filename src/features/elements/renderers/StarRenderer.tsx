import { useCallback, useMemo } from 'react'
import { Line } from 'react-konva'
import { useEditorStore } from '@/stores'
import { generateStarPoints } from '@/lib/utils'
import { applyFillToKonva } from '@/lib/gradients'
import type { StarElement } from '../types'

interface StarRendererProps {
  element: StarElement
  isSelected: boolean
}

export function StarRenderer({ element, isSelected: _isSelected }: StarRendererProps) {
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

  // Get fill props and stroke
  const fillProps = applyFillToKonva(element)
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

  return (
    <Line
      // Transform
      x={element.x}
      y={element.y}
      points={points}
      rotation={element.rotation}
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
      draggable={currentTool === 'select' && !element.locked}
      onDragEnd={handleDragEnd}

      // Selection
      listening={!element.locked}
    />
  )
}
