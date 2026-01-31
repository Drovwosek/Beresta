import { Group, Rect } from 'react-konva'
import { useEditorStore } from '@/stores'
import type { GroupElement } from '../types'
import type { ElementRendererProps } from './ElementRenderer'
import { ElementRenderer } from './ElementRenderer'

export function GroupRenderer({ element, isSelected }: ElementRendererProps) {
  const groupElement = element as GroupElement
  const elements = useEditorStore((s) => s.elements)
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const select = useEditorStore((s) => s.select)
  const toggleSelection = useEditorStore((s) => s.toggleSelection)
  const updateElement = useEditorStore((s) => s.updateElement)

  // Get children elements
  const children = Object.values(elements)
    .filter((el) => el.parentId === groupElement.id)
    .sort((a, b) => a.order - b.order)

  const handleClick = (e: any) => {
    if (groupElement.locked) return

    const isMultiSelect = e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey
    if (isMultiSelect) {
      toggleSelection(groupElement.id)
    } else {
      select(groupElement.id)
    }
  }

  const handleDragEnd = (e: any) => {
    if (groupElement.locked) return
    updateElement(groupElement.id, {
      x: e.target.x(),
      y: e.target.y(),
    })
  }

  const handleTransformEnd = (e: any) => {
    if (groupElement.locked) return
    const node = e.target
    const scaleX = node.scaleX()
    const scaleY = node.scaleY()

    // Reset scale to 1 and apply to width/height
    node.scaleX(1)
    node.scaleY(1)

    updateElement(groupElement.id, {
      x: node.x(),
      y: node.y(),
      width: Math.max(5, node.width() * scaleX),
      height: Math.max(5, node.height() * scaleY),
      rotation: node.rotation(),
    })
  }

  return (
    <Group
      x={groupElement.x}
      y={groupElement.y}
      width={groupElement.width}
      height={groupElement.height}
      rotation={groupElement.rotation}
      draggable={!groupElement.locked}
      onClick={handleClick}
      onTap={handleClick}
      onDragEnd={handleDragEnd}
      onTransformEnd={handleTransformEnd}
      opacity={groupElement.opacity}
    >
      {/* Render selection outline when group is selected */}
      {isSelected && (
        <Rect
          x={0}
          y={0}
          width={groupElement.width}
          height={groupElement.height}
          stroke="#0066FF"
          strokeWidth={2 / useEditorStore.getState().zoom}
          dash={[5, 5]}
          listening={false}
        />
      )}

      {/* Render children */}
      {children.map((child) => (
        <ElementRenderer
          key={child.id}
          element={child}
          isSelected={selectedIds.includes(child.id)}
        />
      ))}
    </Group>
  )
}
