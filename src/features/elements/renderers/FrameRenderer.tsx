import { useMemo, useCallback } from 'react'
import { Rect, Group, Text } from 'react-konva'
import type { FrameElement } from '../types'
import { useEditorStore } from '@/stores'
import { applyFillToKonva, applyEffectsToKonva, getDropShadows, hasMultipleDropShadows } from '@/lib/gradients'
import { getGlobalCompositeOperation } from '@/lib/blendMode'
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

  // Memoized children elements
  const children = useMemo(
    () =>
      Object.values(elements)
        .filter((el) => el.parentId === element.id)
        .sort((a, b) => a.order - b.order),
    [elements, element.id]
  )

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

  const dropShadows = useMemo(() => getDropShadows(element.effects || []), [element.effects])
  const hasMultipleShadows = hasMultipleDropShadows(element.effects || [])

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
      {hasMultipleShadows ? (
        <>
          {dropShadows.map((shadow, index) => {
            const isLast = index === dropShadows.length - 1
            return (
              <Rect
                key={index}
                width={element.width}
                height={element.height}
                {...(isLast ? fillProps : { fill: 'transparent' })}
                stroke={isLast ? stroke?.color || '#CCCCCC' : undefined}
                strokeWidth={isLast ? stroke?.width || 1 : 0}
                dash={isLast ? stroke?.dash : undefined}
                shadowEnabled={true}
                shadowOffsetX={shadow.offsetX}
                shadowOffsetY={shadow.offsetY}
                shadowBlur={shadow.blur}
                shadowColor={shadow.color}
                shadowOpacity={shadow.opacity}
                cornerRadius={cornerRadius}
                globalCompositeOperation={isLast ? globalCompositeOperation : undefined}
                listening={false}
              />
            )
          })}
        </>
      ) : (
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
      )}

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
