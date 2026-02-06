import { useCallback, useMemo } from 'react'
import { Line } from 'react-konva'
import { useEditorStore } from '@/stores'
import { getGlobalCompositeOperation } from '@/lib/blendMode'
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

  const handleClick = useCallback(() => {
    if (currentTool === 'select' && !element.locked) {
      select(element.id)
    }
  }, [currentTool, element.locked, element.id, select])

  if (!element.visible) return null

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
      draggable={currentTool === 'select' && !element.locked}
      onDragEnd={handleDragEnd}

      // Selection
      listening={!element.locked}
    />
  )
}
