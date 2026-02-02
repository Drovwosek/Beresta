import { Rect, Group } from 'react-konva'
import useImage from 'use-image'
import type { RectangleElement, Element, ImageFill } from '../types'
import { useEditorStore } from '@/stores'
import { applyFillToKonva, applyEffectsToKonva } from '@/lib/gradients'

interface RectangleRendererProps {
  element: RectangleElement
  isSelected: boolean
}

export function RectangleRenderer({ element, isSelected: _isSelected }: RectangleRendererProps) {
  const select = useEditorStore((s) => s.select)
  const toggleSelection = useEditorStore((s) => s.toggleSelection)
  const updateElement = useEditorStore((s) => s.updateElement)
  const currentTool = useEditorStore((s) => s.currentTool)
  const setHovered = useEditorStore((s) => s.setHovered)

  // Get stroke
  const stroke = element.strokes[0]

  // Get effects
  const effectsProps = applyEffectsToKonva(element.effects || [])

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

  // Multiple fills support
  const hasMultipleFills = element.fills.length > 1

  // Check for image fill
  const imageFill = element.fills.find((f) => f.type === 'image') as ImageFill | undefined
  const [image] = useImage(imageFill?.src || '')

  // Get image fill props
  const getImageFillProps = (fill: ImageFill, img: HTMLImageElement | undefined) => {
    if (!img) return {}

    const { width, height } = element
    const imgWidth = img.width
    const imgHeight = img.height

    switch (fill.mode) {
      case 'fill': {
        // Scale to fill the entire shape
        const scaleX = width / imgWidth
        const scaleY = height / imgHeight
        return {
          fillPatternImage: img,
          fillPatternScaleX: scaleX,
          fillPatternScaleY: scaleY,
          fillPatternRepeat: 'no-repeat',
        }
      }
      case 'fit': {
        // Scale to fit while maintaining aspect ratio
        const scale = Math.min(width / imgWidth, height / imgHeight)
        const offsetX = (width - imgWidth * scale) / 2
        const offsetY = (height - imgHeight * scale) / 2
        return {
          fillPatternImage: img,
          fillPatternScaleX: scale,
          fillPatternScaleY: scale,
          fillPatternOffsetX: -offsetX / scale,
          fillPatternOffsetY: -offsetY / scale,
          fillPatternRepeat: 'no-repeat',
        }
      }
      case 'crop': {
        // Scale to cover while maintaining aspect ratio (may crop)
        const scale = Math.max(width / imgWidth, height / imgHeight)
        const offsetX = (width - imgWidth * scale) / 2
        const offsetY = (height - imgHeight * scale) / 2
        return {
          fillPatternImage: img,
          fillPatternScaleX: scale,
          fillPatternScaleY: scale,
          fillPatternOffsetX: -offsetX / scale,
          fillPatternOffsetY: -offsetY / scale,
          fillPatternRepeat: 'no-repeat',
        }
      }
      case 'tile': {
        // Tile the image at its original size
        return {
          fillPatternImage: img,
          fillPatternRepeat: 'repeat',
        }
      }
      default:
        return {}
    }
  }

  // Corner radius (use uniform value for now)
  const cornerRadius = element.cornerRadius?.uniform
    ? element.cornerRadius.topLeft
    : [
        element.cornerRadius?.topLeft || 0,
        element.cornerRadius?.topRight || 0,
        element.cornerRadius?.bottomRight || 0,
        element.cornerRadius?.bottomLeft || 0,
      ]

  const handleClick = (e: any) => {
    if (element.locked) return
    e.cancelBubble = true

    if (e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey) {
      toggleSelection(element.id)
    } else {
      select(element.id)
    }
  }

  const handleDragEnd = (e: any) => {
    updateElement(element.id, {
      x: e.target.x(),
      y: e.target.y(),
    })
  }

  const handleTransformEnd = (e: any) => {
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
  }

  // Render multiple fills
  if (hasMultipleFills) {
    return (
      <Group
        x={element.x}
        y={element.y}
        rotation={element.rotation}
        draggable={currentTool === 'select' && !element.locked}
        onClick={handleClick}
        onTap={handleClick}
        onDragEnd={handleDragEnd}
        onTransformEnd={handleTransformEnd}
        onMouseEnter={() => setHovered(element.id)}
        onMouseLeave={() => setHovered(null)}
        globalCompositeOperation={globalCompositeOperation}
      >
        {element.fills.map((fill, index) => {
          if (fill.type === 'image') {
            // Image fill
            const imgFillProps = getImageFillProps(fill, image)
            return (
              <Rect
                key={index}
                width={element.width}
                height={element.height}
                {...imgFillProps}
                opacity={fill.opacity}
                stroke={index === element.fills.length - 1 ? stroke?.color : undefined}
                strokeWidth={index === element.fills.length - 1 ? stroke?.width || 0 : 0}
                dash={index === element.fills.length - 1 ? stroke?.dash : undefined}
                {...(index === element.fills.length - 1 ? effectsProps : {})}
                cornerRadius={cornerRadius}
                listening={false}
              />
            )
          }

          const tempElement: Element = { ...element, fills: [fill] }
          const fillProps = applyFillToKonva(tempElement)
          return (
            <Rect
              key={index}
              width={element.width}
              height={element.height}
              {...fillProps}
              stroke={index === element.fills.length - 1 ? stroke?.color : undefined}
              strokeWidth={index === element.fills.length - 1 ? stroke?.width || 0 : 0}
              dash={index === element.fills.length - 1 ? stroke?.dash : undefined}
              {...(index === element.fills.length - 1 ? effectsProps : {})}
              cornerRadius={cornerRadius}
              listening={false}
            />
          )
        })}
      </Group>
    )
  }

  // Single fill - check if it's an image fill
  if (imageFill && image) {
    const imgFillProps = getImageFillProps(imageFill, image)
    return (
      <Rect
        id={element.id}
        x={element.x}
        y={element.y}
        width={element.width}
        height={element.height}
        rotation={element.rotation}
        {...imgFillProps}
        opacity={element.opacity * imageFill.opacity}
        stroke={stroke?.color}
        strokeWidth={stroke?.width || 0}
        dash={stroke?.dash}
        {...effectsProps}
        cornerRadius={cornerRadius}
        draggable={currentTool === 'select' && !element.locked}
        onClick={handleClick}
        onTap={handleClick}
        onDragEnd={handleDragEnd}
        onTransformEnd={handleTransformEnd}
        onMouseEnter={() => setHovered(element.id)}
        onMouseLeave={() => setHovered(null)}
        globalCompositeOperation={globalCompositeOperation}
      />
    )
  }

  // Single fill
  const fillProps = applyFillToKonva(element)

  return (
    <Rect
      id={element.id}
      x={element.x}
      y={element.y}
      width={element.width}
      height={element.height}
      rotation={element.rotation}
      {...fillProps}
      stroke={stroke?.color}
      strokeWidth={stroke?.width || 0}
      dash={stroke?.dash}
      {...effectsProps}
      cornerRadius={cornerRadius}
      draggable={currentTool === 'select' && !element.locked}
      onClick={handleClick}
      onTap={handleClick}
      onDragEnd={handleDragEnd}
      onTransformEnd={handleTransformEnd}
      onMouseEnter={() => setHovered(element.id)}
      onMouseLeave={() => setHovered(null)}
      globalCompositeOperation={globalCompositeOperation}
    />
  )
}
