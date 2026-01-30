import { Ellipse } from 'react-konva'
import type { EllipseElement, SolidFill } from '../types'
import { useEditorStore } from '@/stores'

interface EllipseRendererProps {
  element: EllipseElement
  isSelected: boolean
}

export function EllipseRenderer({ element, isSelected: _isSelected }: EllipseRendererProps) {
  const select = useEditorStore((s) => s.select)
  const toggleSelection = useEditorStore((s) => s.toggleSelection)
  const updateElement = useEditorStore((s) => s.updateElement)
  const currentTool = useEditorStore((s) => s.currentTool)
  const setHovered = useEditorStore((s) => s.setHovered)

  // Get fill color
  const fill = element.fills[0] as SolidFill | undefined
  const fillColor = fill ? fill.color : 'transparent'
  const fillOpacity = fill ? fill.opacity : 1

  // Get stroke
  const stroke = element.strokes[0]

  const handleClick = (e: any) => {
    if (element.locked) return
    e.cancelBubble = true

    if (e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey) {
      toggleSelection(element.id)
    } else {
      select(element.id)
    }
  }

  const handleDragEnd = (e: any) => {
    // Ellipse uses center point, need to adjust
    updateElement(element.id, {
      x: e.target.x() - element.width / 2,
      y: e.target.y() - element.height / 2,
    })
  }

  return (
    <Ellipse
      id={element.id}
      // Ellipse is positioned by center
      x={element.x + element.width / 2}
      y={element.y + element.height / 2}
      radiusX={element.width / 2}
      radiusY={element.height / 2}
      rotation={element.rotation}
      fill={fillColor}
      opacity={element.opacity * fillOpacity}
      stroke={stroke?.color}
      strokeWidth={stroke?.width || 0}
      draggable={currentTool === 'select' && !element.locked}
      onClick={handleClick}
      onTap={handleClick}
      onDragEnd={handleDragEnd}
      onMouseEnter={() => setHovered(element.id)}
      onMouseLeave={() => setHovered(null)}
    />
  )
}
