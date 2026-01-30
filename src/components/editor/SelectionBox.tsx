import { Rect } from 'react-konva'
import { useEditorStore } from '@/stores'

export function SelectionBox() {
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const elements = useEditorStore((s) => s.elements)

  const selectedElements = selectedIds
    .map((id) => elements[id])
    .filter(Boolean)

  if (selectedElements.length === 0) {
    return null
  }

  // For multiple selection, show a bounding box
  if (selectedElements.length > 1) {
    const bounds = selectedElements.reduce(
      (acc, el) => ({
        minX: Math.min(acc.minX, el.x),
        minY: Math.min(acc.minY, el.y),
        maxX: Math.max(acc.maxX, el.x + el.width),
        maxY: Math.max(acc.maxY, el.y + el.height),
      }),
      { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }
    )

    return (
      <Rect
        x={bounds.minX}
        y={bounds.minY}
        width={bounds.maxX - bounds.minX}
        height={bounds.maxY - bounds.minY}
        stroke="#0D99FF"
        strokeWidth={1}
        dash={[5, 5]}
        listening={false}
      />
    )
  }

  // Single selection - show selection outline
  const element = selectedElements[0]

  return (
    <Rect
      x={element.x}
      y={element.y}
      width={element.width}
      height={element.height}
      rotation={element.rotation}
      stroke="#0D99FF"
      strokeWidth={2}
      listening={false}
    />
  )
}
