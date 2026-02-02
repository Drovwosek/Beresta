import { Rect, Group, Text, Line } from 'react-konva'
import type { ComponentSetElement } from '../types'
import { useEditorStore } from '@/stores'

interface ComponentSetRendererProps {
  element: ComponentSetElement
  isSelected: boolean
}

export function ComponentSetRenderer({ element, isSelected: _isSelected }: ComponentSetRendererProps) {
  const select = useEditorStore((s) => s.select)
  const toggleSelection = useEditorStore((s) => s.toggleSelection)
  const updateElement = useEditorStore((s) => s.updateElement)
  const currentTool = useEditorStore((s) => s.currentTool)
  const setHovered = useEditorStore((s) => s.setHovered)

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
    updateElement(element.id, {
      x: e.target.x(),
      y: e.target.y(),
    })
  }

  // Four-diamond icon for component set indicator
  const iconSize = 12
  const iconX = -iconSize - 6
  const iconY = -18

  // Build variant property labels
  const propertyLabels = element.variantProperties
    .map((p) => `${p.name}: ${p.values.length} values`)
    .join(' · ')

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
      opacity={element.opacity}
      globalCompositeOperation={globalCompositeOperation}
    >
      {/* Component Set indicator - four small diamonds */}
      <Group x={iconX} y={iconY}>
        {/* Top-left diamond */}
        <Line
          points={[2, 0, 4, 2, 2, 4, 0, 2]}
          closed
          fill="#9747FF"
          listening={false}
        />
        {/* Top-right diamond */}
        <Line
          points={[8, 0, 10, 2, 8, 4, 6, 2]}
          closed
          fill="#9747FF"
          listening={false}
        />
        {/* Bottom-left diamond */}
        <Line
          points={[2, 6, 4, 8, 2, 10, 0, 8]}
          closed
          fill="#9747FF"
          listening={false}
        />
        {/* Bottom-right diamond */}
        <Line
          points={[8, 6, 10, 8, 8, 10, 6, 8]}
          closed
          fill="#9747FF"
          listening={false}
        />
      </Group>

      {/* Component Set name label */}
      <Text
        x={0}
        y={-22}
        text={element.name}
        fontSize={12}
        fill="#9747FF"
        fontStyle="bold"
        listening={false}
      />

      {/* Variant properties info */}
      {propertyLabels && (
        <Text
          x={0}
          y={-8}
          text={propertyLabels}
          fontSize={10}
          fill="#9747FF"
          listening={false}
        />
      )}

      {/* Component Set background - purple dashed border */}
      <Rect
        width={element.width}
        height={element.height}
        fill="transparent"
        stroke="#9747FF"
        strokeWidth={2}
        dash={[6, 4]}
        cornerRadius={element.cornerRadius?.uniform ? element.cornerRadius.topLeft : 0}
      />

      {/* Variant count badge */}
      <Group x={element.width - 30} y={-18}>
        <Rect
          width={30}
          height={16}
          fill="#9747FF"
          cornerRadius={4}
        />
        <Text
          x={4}
          y={2}
          text={`${element.variantIds.length}`}
          fontSize={11}
          fill="white"
          fontStyle="bold"
          listening={false}
        />
      </Group>
    </Group>
  )
}
