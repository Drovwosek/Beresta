import { useCallback, useMemo } from 'react'
import { Line } from 'react-konva'
import { useEditorStore } from '@/stores'
import { generatePolygonPoints } from '@/lib/utils'
import { applyFillToKonva } from '@/lib/gradients'
import type { PolygonElement } from '../types'

interface PolygonRendererProps {
  element: PolygonElement
  isSelected: boolean
}

export function PolygonRenderer({ element, isSelected: _isSelected }: PolygonRendererProps) {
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

  // Generate polygon points based on width, height, and sides
  const polygonPoints = useMemo(
    () => generatePolygonPoints(element.width, element.height, element.sides),
    [element.width, element.height, element.sides]
  )

  // Convert points to flat array for Konva
  const points = polygonPoints.flatMap((p) => [p.x, p.y])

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
      draggable={currentTool === 'select' && !element.locked}
      onDragEnd={handleDragEnd}

      // Selection
      listening={!element.locked}
    />
  )
}
