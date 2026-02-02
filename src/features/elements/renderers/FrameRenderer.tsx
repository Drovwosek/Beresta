import { Rect, Group, Text } from 'react-konva'
import type { FrameElement } from '../types'
import { useEditorStore } from '@/stores'
import { applyFillToKonva, applyEffectsToKonva } from '@/lib/gradients'
import { ElementRenderer } from './ElementRenderer'

interface FrameRendererProps {
  element: FrameElement
  isSelected: boolean
}

export function FrameRenderer({ element, isSelected }: FrameRendererProps) {
  const elements = useEditorStore((s) => s.elements)
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const select = useEditorStore((s) => s.select)
  const toggleSelection = useEditorStore((s) => s.toggleSelection)
  const updateElement = useEditorStore((s) => s.updateElement)
  const currentTool = useEditorStore((s) => s.currentTool)
  const setHovered = useEditorStore((s) => s.setHovered)
  const zoom = useEditorStore((s) => s.zoom)

  // Get children elements
  const children = Object.values(elements)
    .filter((el) => el.parentId === element.id)
    .sort((a, b) => a.order - b.order)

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
      {/* Frame name label */}
      <Text
        x={0}
        y={-20}
        text={element.name}
        fontSize={12}
        fill="#666666"
        listening={false}
      />

      {/* Frame background */}
      <Rect
        width={element.width}
        height={element.height}
        {...fillProps}
        stroke={stroke?.color || '#CCCCCC'}
        strokeWidth={stroke?.width || 1}
        dash={stroke?.dash}
        {...effectsProps}
        cornerRadius={cornerRadius}
        globalCompositeOperation={globalCompositeOperation}
      />

      {/* Render children */}
      {children.map((child) => (
        <ElementRenderer
          key={child.id}
          element={child}
          isSelected={selectedIds.includes(child.id)}
        />
      ))}

      {/* Selection outline when frame is selected */}
      {isSelected && (
        <Rect
          width={element.width}
          height={element.height}
          stroke="#0066FF"
          strokeWidth={2 / zoom}
          dash={[5, 5]}
          listening={false}
          cornerRadius={cornerRadius}
        />
      )}
    </Group>
  )
}
