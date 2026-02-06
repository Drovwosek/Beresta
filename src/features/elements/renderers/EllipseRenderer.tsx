import { useMemo, useCallback } from 'react'
import { Ellipse, Group } from 'react-konva'
import type { EllipseElement } from '../types'
import { useEditorStore } from '@/stores'
import { applyFillToKonva, applyEffectsToKonva, getDropShadows, hasMultipleDropShadows } from '@/lib/gradients'
import { getGlobalCompositeOperation } from '@/lib/blendMode'
import { useElementDrag } from '../hooks/useElementDrag'

interface EllipseRendererProps {
  element: EllipseElement
  isSelected: boolean
}

export function EllipseRenderer({ element, isSelected: _isSelected }: EllipseRendererProps) {
  const select = useEditorStore((s) => s.select)
  const toggleSelection = useEditorStore((s) => s.toggleSelection)
  const currentTool = useEditorStore((s) => s.currentTool)
  const setHovered = useEditorStore((s) => s.setHovered)

  // For ellipse, the drag position is at center, so we need offset
  const centerOffset = useMemo(
    () => ({ x: element.width / 2, y: element.height / 2 }),
    [element.width, element.height]
  )
  const { handleDragEnd } = useElementDrag(element.id, { centerOffset })

  // Memoized computed values
  const fillProps = useMemo(() => applyFillToKonva(element), [element])
  const stroke = element.strokes[0]
  const effectsProps = useMemo(() => applyEffectsToKonva(element.effects || []), [element.effects])
  const globalCompositeOperation = useMemo(
    () => getGlobalCompositeOperation(element.blendMode),
    [element.blendMode]
  )
  const dropShadows = useMemo(() => getDropShadows(element.effects || []), [element.effects])
  const hasMultipleShadows = hasMultipleDropShadows(element.effects || [])

  const handleClick = useCallback((e: any) => {
    if (element.locked) return
    e.cancelBubble = true

    if (e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey) {
      toggleSelection(element.id)
    } else {
      select(element.id)
    }
  }, [element.locked, element.id, toggleSelection, select])

  const handleMouseEnter = useCallback(() => setHovered(element.id), [element.id, setHovered])
  const handleMouseLeave = useCallback(() => setHovered(null), [setHovered])

  const isDraggable = currentTool === 'select' && !element.locked

  // Multiple shadows
  if (hasMultipleShadows) {
    return (
      <Group
        x={element.x + element.width / 2}
        y={element.y + element.height / 2}
        rotation={element.rotation}
        scaleX={element.scaleX}
        scaleY={element.scaleY}
        draggable={isDraggable}
        onClick={handleClick}
        onTap={handleClick}
        onDragEnd={handleDragEnd}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        globalCompositeOperation={globalCompositeOperation}
      >
        {dropShadows.map((shadow, index) => {
          const isLast = index === dropShadows.length - 1
          return (
            <Ellipse
              key={index}
              radiusX={element.width / 2}
              radiusY={element.height / 2}
              {...(isLast ? fillProps : { fill: 'transparent' })}
              stroke={isLast ? stroke?.color : undefined}
              strokeWidth={isLast ? stroke?.width || 0 : 0}
              dash={isLast ? stroke?.dash : undefined}
              shadowEnabled={true}
              shadowOffsetX={shadow.offsetX}
              shadowOffsetY={shadow.offsetY}
              shadowBlur={shadow.blur}
              shadowColor={shadow.color}
              shadowOpacity={shadow.opacity}
              listening={false}
            />
          )
        })}
      </Group>
    )
  }

  // Single/no shadow
  return (
    <Ellipse
      id={element.id}
      // Ellipse is positioned by center
      x={element.x + element.width / 2}
      y={element.y + element.height / 2}
      radiusX={element.width / 2}
      radiusY={element.height / 2}
      rotation={element.rotation}
      scaleX={element.scaleX}
      scaleY={element.scaleY}
      {...fillProps}
      stroke={stroke?.color}
      strokeWidth={stroke?.width || 0}
      dash={stroke?.dash}
      {...effectsProps}
      draggable={isDraggable}
      onClick={handleClick}
      onTap={handleClick}
      onDragEnd={handleDragEnd}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      globalCompositeOperation={globalCompositeOperation}
    />
  )
}
