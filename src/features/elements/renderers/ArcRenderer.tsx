import { useMemo, useCallback } from 'react'
import { Arc, Group } from 'react-konva'
import type { ArcElement } from '../types'
import { useEditorStore } from '@/stores'
import { applyFillToKonva, applyEffectsToKonva, getDropShadows, hasMultipleDropShadows } from '@/lib/gradients'
import { useElementDrag } from '../hooks/useElementDrag'
import { getGlobalCompositeOperation } from '@/lib/blendMode'

interface ArcRendererProps {
  element: ArcElement
  isSelected: boolean
}

export function ArcRenderer({ element, isSelected: _isSelected }: ArcRendererProps) {
  const select = useEditorStore((s) => s.select)
  const toggleSelection = useEditorStore((s) => s.toggleSelection)
  const currentTool = useEditorStore((s) => s.currentTool)
  const setHovered = useEditorStore((s) => s.setHovered)

  // Arc uses center point, so we need offset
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

  const { outerRadius, innerRadius } = useMemo(() => {
    const outer = Math.min(element.width, element.height) / 2
    return { outerRadius: outer, innerRadius: outer * element.innerRadius }
  }, [element.width, element.height, element.innerRadius])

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

  const handleMouseEnter = useCallback(() => setHovered(element.id), [element.id, setHovered])
  const handleMouseLeave = useCallback(() => setHovered(null), [setHovered])

  const isDraggable = currentTool === 'select' && !element.locked

  // Multiple shadows
  if (hasMultipleShadows) {
    return (
      <Group
        x={element.x + element.width / 2}
        y={element.y + element.height / 2}
        rotation={element.rotation + element.startAngle}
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
            <Arc
              key={index}
              innerRadius={innerRadius}
              outerRadius={outerRadius}
              angle={element.endAngle - element.startAngle}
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
    <Arc
      id={element.id}
      // Arc is positioned by center
      x={element.x + element.width / 2}
      y={element.y + element.height / 2}
      innerRadius={innerRadius}
      outerRadius={outerRadius}
      angle={element.endAngle - element.startAngle}
      rotation={element.rotation + element.startAngle}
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
