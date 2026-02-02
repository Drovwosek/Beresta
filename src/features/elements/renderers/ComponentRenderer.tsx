import { Rect, Group, Text, Line } from 'react-konva'
import type { ComponentElement } from '../types'
import { useEditorStore } from '@/stores'
import { applyFillToKonva, applyEffectsToKonva } from '@/lib/gradients'

interface ComponentRendererProps {
  element: ComponentElement
  isSelected: boolean
}

export function ComponentRenderer({ element, isSelected: _isSelected }: ComponentRendererProps) {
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

  // Corner radius
  const cornerRadius = element.cornerRadius?.uniform
    ? element.cornerRadius.topLeft
    : [
        element.cornerRadius?.topLeft || 0,
        element.cornerRadius?.topRight || 0,
        element.cornerRadius?.bottomRight || 0,
        element.cornerRadius?.bottomLeft || 0,
      ]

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
    updateElement(element.id, {
      x: e.target.x(),
      y: e.target.y(),
    })
  }

  // Diamond icon for component indicator
  const diamondSize = 8
  const diamondX = -diamondSize - 4
  const diamondY = -15

  return (
    <Group
      x={element.x}
      y={element.y}
      rotation={element.rotation}
      draggable={currentTool === 'select' && !element.locked}
      onClick={handleClick}
      onTap={handleClick}
      onDragEnd={handleDragEnd}
      onMouseEnter={() => setHovered(element.id)}
      onMouseLeave={() => setHovered(null)}
      clipFunc={
        element.clipContent
          ? (ctx) => {
              ctx.rect(0, 0, element.width, element.height)
            }
          : undefined
      }
    >
      {/* Component indicator diamond */}
      <Line
        points={[
          diamondX + diamondSize / 2, diamondY,
          diamondX + diamondSize, diamondY + diamondSize / 2,
          diamondX + diamondSize / 2, diamondY + diamondSize,
          diamondX, diamondY + diamondSize / 2,
        ]}
        closed
        fill="#9747FF"
        listening={false}
      />

      {/* Component name label */}
      <Text
        x={0}
        y={-20}
        text={element.name}
        fontSize={12}
        fill="#9747FF"
        fontStyle="bold"
        listening={false}
      />

      {/* Component background with purple border */}
      <Rect
        width={element.width}
        height={element.height}
        {...fillProps}
        stroke={stroke?.color || '#9747FF'}
        strokeWidth={stroke?.width || 1}
        dash={stroke?.dash || [4, 4]}
        {...effectsProps}
        cornerRadius={cornerRadius}
        globalCompositeOperation={globalCompositeOperation}
      />
    </Group>
  )
}
