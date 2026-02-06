import { useMemo, useCallback } from 'react'
import { Rect, Group, Text, Line } from 'react-konva'
import type { ComponentElement } from '../types'
import { useEditorStore } from '@/stores'
import { applyFillToKonva, applyEffectsToKonva } from '@/lib/gradients'
import { getGlobalCompositeOperation } from '@/lib/blendMode'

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

  // Diamond icon for component indicator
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
