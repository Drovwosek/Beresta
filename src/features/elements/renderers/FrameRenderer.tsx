import { Rect, Group, Text } from 'react-konva'
import type { FrameElement, SolidFill } from '../types'
import { useEditorStore } from '@/stores'

interface FrameRendererProps {
  element: FrameElement
  isSelected: boolean
}

export function FrameRenderer({ element, isSelected: _isSelected }: FrameRendererProps) {
  const select = useEditorStore((s) => s.select)
  const toggleSelection = useEditorStore((s) => s.toggleSelection)
  const updateElement = useEditorStore((s) => s.updateElement)
  const currentTool = useEditorStore((s) => s.currentTool)
  const setHovered = useEditorStore((s) => s.setHovered)

  // Get fill color
  const fill = element.fills[0] as SolidFill | undefined
  const fillColor = fill ? fill.color : '#FFFFFF'
  const fillOpacity = fill ? fill.opacity : 1

  // Get stroke
  const stroke = element.strokes[0]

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
        fill={fillColor}
        opacity={element.opacity * fillOpacity}
        stroke={stroke?.color || '#CCCCCC'}
        strokeWidth={stroke?.width || 1}
        cornerRadius={cornerRadius}
      />
    </Group>
  )
}
