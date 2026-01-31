import { useCallback } from 'react'
import { Image } from 'react-konva'
import useImage from 'use-image'
import { useEditorStore } from '@/stores'
import type { ImageElement } from '../types'

interface ImageRendererProps {
  element: ImageElement
  isSelected: boolean
}

export function ImageRenderer({ element, isSelected: _isSelected }: ImageRendererProps) {
  const currentTool = useEditorStore((s) => s.currentTool)
  const updateElement = useEditorStore((s) => s.updateElement)
  const select = useEditorStore((s) => s.select)
  const setHovered = useEditorStore((s) => s.setHovered)

  // Load image using use-image hook
  const [image] = useImage(element.src)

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

  const handleDragEnd = useCallback(
    (e: any) => {
      updateElement(element.id, {
        x: e.target.x(),
        y: e.target.y(),
      })
    },
    [element.id, updateElement]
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

  if (!element.visible) return null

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

  return (
    <Image
      id={element.id}
      x={element.x}
      y={element.y}
      width={element.width}
      height={element.height}
      rotation={element.rotation}
      image={image}
      opacity={element.opacity}
      globalCompositeOperation={globalCompositeOperation}
      draggable={currentTool === 'select' && !element.locked}
      onClick={handleClick}
      onTap={handleClick}
      onDragEnd={handleDragEnd}
      onTransformEnd={handleTransformEnd}
      onMouseEnter={() => setHovered(element.id)}
      onMouseLeave={() => setHovered(null)}
      listening={!element.locked}
    />
  )
}
