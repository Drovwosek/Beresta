import { useCallback, useMemo } from 'react'
import { Image, Group } from 'react-konva'
import useImage from 'use-image'
import { useEditorStore } from '@/stores'
import { getDropShadows, hasMultipleDropShadows } from '@/lib/gradients'
import type { ImageElement } from '../types'
import { useElementDrag } from '../hooks/useElementDrag'
import { getGlobalCompositeOperation } from '@/lib/blendMode'

interface ImageRendererProps {
  element: ImageElement
  isSelected: boolean
}

export function ImageRenderer({ element, isSelected: _isSelected }: ImageRendererProps) {
  const currentTool = useEditorStore((s) => s.currentTool)
  const updateElement = useEditorStore((s) => s.updateElement)
  const select = useEditorStore((s) => s.select)
  const setHovered = useEditorStore((s) => s.setHovered)
  const { handleDragEnd } = useElementDrag(element.id)

  // Load image using use-image hook
  const [image] = useImage(element.src)

  // Memoized computed value
  const globalCompositeOperation = useMemo(
    () => getGlobalCompositeOperation(element.blendMode),
    [element.blendMode]
  )
  const dropShadows = useMemo(() => getDropShadows(element.effects || []), [element.effects])
  const hasMultipleShadows = hasMultipleDropShadows(element.effects || [])

  const handleClick = useCallback(
    (e: any) => {
      if (element.locked) return
      e.cancelBubble = true

      if (e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey) {
        useEditorStore.getState().toggleSelection(element.id)
      } else {
        select(element.id)
      }
    },
    [element.locked, element.id, select]
  )

  const handleTransformEnd = useCallback(
    (e: any) => {
      const node = e.target
      const scaleX = node.scaleX()
      const scaleY = node.scaleY()

      // Reset scale and apply to dimensions
      node.scaleX(1)
      node.scaleY(1)

      updateElement(element.id, {
        x: node.x(),
        y: node.y(),
        width: Math.max(5, node.width() * scaleX),
        height: Math.max(5, node.height() * scaleY),
        rotation: node.rotation(),
      })
    },
    [element.id, updateElement]
  )

  const handleMouseEnter = useCallback(() => setHovered(element.id), [element.id, setHovered])
  const handleMouseLeave = useCallback(() => setHovered(null), [setHovered])

  if (!element.visible) return null

  const isDraggable = currentTool === 'select' && !element.locked

  // Multiple shadows
  if (hasMultipleShadows) {
    return (
      <Group
        x={element.x}
        y={element.y}
        rotation={element.rotation}
        scaleX={element.scaleX}
        scaleY={element.scaleY}
        draggable={isDraggable}
        onClick={handleClick}
        onTap={handleClick}
        onDragEnd={handleDragEnd}
        onTransformEnd={handleTransformEnd}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        globalCompositeOperation={globalCompositeOperation}
      >
        {dropShadows.map((shadow, index) => {
          const isLast = index === dropShadows.length - 1
          return (
            <Image
              key={index}
              width={element.width}
              height={element.height}
              image={image}
              opacity={isLast ? element.opacity : 0}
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
    <Image
      id={element.id}
      x={element.x}
      y={element.y}
      width={element.width}
      height={element.height}
      rotation={element.rotation}
      scaleX={element.scaleX}
      scaleY={element.scaleY}
      image={image}
      opacity={element.opacity}
      globalCompositeOperation={globalCompositeOperation}
      draggable={isDraggable}
      onClick={handleClick}
      onTap={handleClick}
      onDragEnd={handleDragEnd}
      onTransformEnd={handleTransformEnd}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      listening={!element.locked}
    />
  )
}
