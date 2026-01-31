import { Ellipse } from 'react-konva'
import type { EllipseElement } from '../types'
import { useEditorStore } from '@/stores'
import { applyFillToKonva, applyEffectsToKonva } from '@/lib/gradients'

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

  // Get fill props
  const fillProps = applyFillToKonva(element)

  // Get stroke
  const stroke = element.strokes[0]

  // Get effects
  const effectsProps = applyEffectsToKonva(element.effects || [])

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
      {...fillProps}
      stroke={stroke?.color}
      strokeWidth={stroke?.width || 0}
      dash={stroke?.dash}
      {...effectsProps}
      draggable={currentTool === 'select' && !element.locked}
      onClick={handleClick}
      onTap={handleClick}
      onDragEnd={handleDragEnd}
      onMouseEnter={() => setHovered(element.id)}
      onMouseLeave={() => setHovered(null)}
      globalCompositeOperation={globalCompositeOperation}
    />
  )
}
