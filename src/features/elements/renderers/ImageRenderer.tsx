import { useCallback, useMemo } from 'react'
import { Image } from 'react-konva'
import useImage from 'use-image'
import { useEditorStore } from '@/stores'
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
      draggable={currentTool === 'select' && !element.locked}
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
