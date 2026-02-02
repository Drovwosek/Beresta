import { Rect, Group, Text, Line } from 'react-konva'
import type { InstanceElement, ComponentElement, Element } from '../types'
import { useEditorStore } from '@/stores'
import { applyFillToKonva, applyEffectsToKonva } from '@/lib/gradients'
import { ElementRenderer } from './ElementRenderer'

interface InstanceRendererProps {
  element: InstanceElement
  isSelected: boolean
}

export function InstanceRenderer({ element, isSelected: _isSelected }: InstanceRendererProps) {
  const select = useEditorStore((s) => s.select)
  const toggleSelection = useEditorStore((s) => s.toggleSelection)
  const updateElement = useEditorStore((s) => s.updateElement)
  const currentTool = useEditorStore((s) => s.currentTool)
  const setHovered = useEditorStore((s) => s.setHovered)
  const elements = useEditorStore((s) => s.elements)

  // Get the main component
  const component = elements[element.componentId] as ComponentElement | undefined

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

  // Get component children with overrides applied
  const componentChildren = component
    ? Object.values(elements)
        .filter((el) => el.parentId === element.componentId)
        .sort((a, b) => a.order - b.order)
        .map((child) => {
          const overrides = element.overrides[child.id] || {}
          return { ...child, ...overrides } as Element
        })
    : []

  // Diamond icon for instance indicator (outline)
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
      {/* Instance indicator diamond (outline) */}
      <Line
        points={[
          diamondX + diamondSize / 2, diamondY,
          diamondX + diamondSize, diamondY + diamondSize / 2,
          diamondX + diamondSize / 2, diamondY + diamondSize,
          diamondX, diamondY + diamondSize / 2,
        ]}
        closed
        stroke="#9747FF"
        strokeWidth={1.5}
        listening={false}
      />

      {/* Instance name label */}
      <Text
        x={0}
        y={-20}
        text={element.name}
        fontSize={12}
        fill="#9747FF"
        listening={false}
      />

      {/* Instance background */}
      <Rect
        width={element.width}
        height={element.height}
        {...fillProps}
        stroke={stroke?.color || '#9747FF'}
        strokeWidth={stroke?.width || 1}
        dash={stroke?.dash}
        {...effectsProps}
        cornerRadius={cornerRadius}
        globalCompositeOperation={globalCompositeOperation}
      />

      {/* Render component children with overrides */}
      {componentChildren.map((child) => (
        <ElementRenderer
          key={child.id}
          element={child}
          isSelected={false}
        />
      ))}
    </Group>
  )
}
