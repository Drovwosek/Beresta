import { useMemo, useCallback } from 'react'
import { Rect, Group, Text, Line } from 'react-konva'
import type { InstanceElement, ComponentElement, Element } from '../types'
import { useEditorStore } from '@/stores'
import { applyFillToKonva, applyEffectsToKonva } from '@/lib/gradients'
import { ElementRenderer } from './ElementRenderer'
import { getGlobalCompositeOperation } from '@/lib/blendMode'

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

  // Memoized computed values
  const fillProps = useMemo(() => applyFillToKonva(element), [element])
  const stroke = element.strokes[0]
  const effectsProps = useMemo(() => applyEffectsToKonva(element.effects || []), [element.effects])
  const globalCompositeOperation = useMemo(
    () => getGlobalCompositeOperation(element.blendMode),
    [element.blendMode]
  )

  const cornerRadius = useMemo(
    () =>
      element.cornerRadius?.uniform
        ? element.cornerRadius.topLeft
        : [
            element.cornerRadius?.topLeft || 0,
            element.cornerRadius?.topRight || 0,
            element.cornerRadius?.bottomRight || 0,
            element.cornerRadius?.bottomLeft || 0,
          ],
    [element.cornerRadius]
  )

  // Memoized component children with overrides applied
  const componentChildren = useMemo(
    () =>
      component
        ? Object.values(elements)
            .filter((el) => el.parentId === element.componentId)
            .sort((a, b) => a.order - b.order)
            .map((child) => {
              const overrides = element.overrides[child.id] || {}
              return { ...child, ...overrides } as Element
            })
        : [],
    [component, elements, element.componentId, element.overrides]
  )

  const handleClick = useCallback(
    (e: any) => {
      if (element.locked) return
      e.cancelBubble = true

      if (e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey) {
        toggleSelection(element.id)
      } else {
        select(element.id)
      }
    },
    [element.locked, element.id, toggleSelection, select]
  )

  const handleDragEnd = useCallback(
    (e: any) => {
      updateElement(element.id, {
        x: e.target.x(),
        y: e.target.y(),
      })
    },
    [element.id, updateElement]
  )

  const handleMouseEnter = useCallback(() => setHovered(element.id), [element.id, setHovered])
  const handleMouseLeave = useCallback(() => setHovered(null), [setHovered])

  // Diamond icon for instance indicator (outline)
  const diamondSize = 8
  const diamondX = -diamondSize - 4
  const diamondY = -15

  return (
    <Group
      x={element.x}
      y={element.y}
      rotation={element.rotation}
        scaleX={element.scaleX}
        scaleY={element.scaleY}
      draggable={currentTool === 'select' && !element.locked}
      onClick={handleClick}
      onTap={handleClick}
      onDragEnd={handleDragEnd}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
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
