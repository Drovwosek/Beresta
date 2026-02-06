import { useCallback, useMemo } from 'react'
import { Rect, Group } from 'react-konva'
import useImage from 'use-image'
import type { RectangleElement, Element, ImageFill } from '../types'
import { useEditorStore } from '@/stores'
import { applyFillToKonva, applyEffectsToKonva, getDropShadows, hasMultipleDropShadows } from '@/lib/gradients'
import { getGlobalCompositeOperation } from '@/lib/blendMode'
import { useElementDrag } from '../hooks/useElementDrag'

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
  const { handleDragEnd } = useElementDrag(element.id)

  // Memoized values
  const stroke = element.strokes[0]
  const effectsProps = useMemo(() => applyEffectsToKonva(element.effects || []), [element.effects])
  const globalCompositeOperation = useMemo(() => getGlobalCompositeOperation(element.blendMode), [element.blendMode])
  const hasMultipleFills = element.fills.length > 1
  const dropShadows = useMemo(() => getDropShadows(element.effects || []), [element.effects])
  const hasMultipleShadows = hasMultipleDropShadows(element.effects || [])

  // Image fill
  const imageFill = element.fills.find((f) => f.type === 'image') as ImageFill | undefined
  const [image] = useImage(imageFill?.src || '')

  // Corner radius
  const cornerRadius = useMemo(() => {
    return element.cornerRadius?.uniform
      ? element.cornerRadius.topLeft
      : [
          element.cornerRadius?.topLeft || 0,
          element.cornerRadius?.topRight || 0,
          element.cornerRadius?.bottomRight || 0,
          element.cornerRadius?.bottomLeft || 0,
        ]
  }, [element.cornerRadius])

  // Single fill props
  const fillProps = useMemo(() => applyFillToKonva(element), [element.fills])

  // Memoized callbacks
  const handleClick = useCallback((e: any) => {
    if (element.locked) return
    e.cancelBubble = true

    if (e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey) {
      toggleSelection(element.id)
    } else {
      select(element.id)
    }
  }, [element.locked, element.id, toggleSelection, select])

  const handleTransformEnd = useCallback((e: any) => {
    const node = e.target
    const scaleX = node.scaleX()
    const scaleY = node.scaleY()

    node.scaleX(1)
    node.scaleY(1)

    updateElement(element.id, {
      x: node.x(),
      y: node.y(),
      width: Math.max(5, node.width() * scaleX),
      height: Math.max(5, node.height() * scaleY),
      rotation: node.rotation(),
    })
  }, [element.id, updateElement])

  const handleMouseEnter = useCallback(() => setHovered(element.id), [element.id, setHovered])
  const handleMouseLeave = useCallback(() => setHovered(null), [setHovered])

  // Image fill props helper
  const getImageFillProps = useCallback((fill: ImageFill, img: HTMLImageElement | undefined) => {
    if (!img) return {}

    const { width, height } = element
    const imgWidth = img.width
    const imgHeight = img.height

    switch (fill.mode) {
      case 'fill': {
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
        return {
          fillPatternImage: img,
          fillPatternRepeat: 'repeat',
        }
      }
      default:
        return {}
    }
  }, [element.width, element.height])

  const isDraggable = currentTool === 'select' && !element.locked

  // Render multiple fills
  if (hasMultipleFills) {
    // Multiple fills + multiple shadows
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
          {dropShadows.map((shadow, shadowIndex) => {
            const isLastShadow = shadowIndex === dropShadows.length - 1
            return element.fills.map((fill, fillIndex) => {
              const isLastFill = fillIndex === element.fills.length - 1

              if (fill.type === 'image') {
                const imgFillProps = getImageFillProps(fill, image)
                return (
                  <Rect
                    key={`shadow-${shadowIndex}-fill-${fillIndex}`}
                    width={element.width}
                    height={element.height}
                    {...(isLastShadow && isLastFill ? imgFillProps : {})}
                    opacity={isLastShadow && isLastFill ? fill.opacity : 0}
                    stroke={isLastShadow && isLastFill ? stroke?.color : undefined}
                    strokeWidth={isLastShadow && isLastFill ? stroke?.width || 0 : 0}
                    dash={isLastShadow && isLastFill ? stroke?.dash : undefined}
                    shadowEnabled={true}
                    shadowOffsetX={shadow.offsetX}
                    shadowOffsetY={shadow.offsetY}
                    shadowBlur={shadow.blur}
                    shadowColor={shadow.color}
                    shadowOpacity={shadow.opacity}
                    cornerRadius={cornerRadius}
                    listening={false}
                  />
                )
              }

              const tempElement: Element = { ...element, fills: [fill] }
              const tempFillProps = applyFillToKonva(tempElement)
              return (
                <Rect
                  key={`shadow-${shadowIndex}-fill-${fillIndex}`}
                  width={element.width}
                  height={element.height}
                  {...(isLastShadow && isLastFill ? tempFillProps : { fill: 'transparent' })}
                  stroke={isLastShadow && isLastFill ? stroke?.color : undefined}
                  strokeWidth={isLastShadow && isLastFill ? stroke?.width || 0 : 0}
                  dash={isLastShadow && isLastFill ? stroke?.dash : undefined}
                  shadowEnabled={true}
                  shadowOffsetX={shadow.offsetX}
                  shadowOffsetY={shadow.offsetY}
                  shadowBlur={shadow.blur}
                  shadowColor={shadow.color}
                  shadowOpacity={shadow.opacity}
                  cornerRadius={cornerRadius}
                  listening={false}
                />
              )
            })
          })}
        </Group>
      )
    }

    // Multiple fills + single/no shadow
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
        {element.fills.map((fill, index) => {
          const isLast = index === element.fills.length - 1

          if (fill.type === 'image') {
            const imgFillProps = getImageFillProps(fill, image)
            return (
              <Rect
                key={index}
                width={element.width}
                height={element.height}
                {...imgFillProps}
                opacity={fill.opacity}
                stroke={isLast ? stroke?.color : undefined}
                strokeWidth={isLast ? stroke?.width || 0 : 0}
                dash={isLast ? stroke?.dash : undefined}
                {...(isLast ? effectsProps : {})}
                cornerRadius={cornerRadius}
                listening={false}
              />
            )
          }

          const tempElement: Element = { ...element, fills: [fill] }
          const tempFillProps = applyFillToKonva(tempElement)
          return (
            <Rect
              key={index}
              width={element.width}
              height={element.height}
              {...tempFillProps}
              stroke={isLast ? stroke?.color : undefined}
              strokeWidth={isLast ? stroke?.width || 0 : 0}
              dash={isLast ? stroke?.dash : undefined}
              {...(isLast ? effectsProps : {})}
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

    // Image fill + multiple shadows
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
              <Rect
                key={index}
                width={element.width}
                height={element.height}
                {...(isLast ? imgFillProps : {})}
                opacity={isLast ? element.opacity * imageFill.opacity : 0}
                stroke={isLast ? stroke?.color : undefined}
                strokeWidth={isLast ? stroke?.width || 0 : 0}
                dash={isLast ? stroke?.dash : undefined}
                shadowEnabled={true}
                shadowOffsetX={shadow.offsetX}
                shadowOffsetY={shadow.offsetY}
                shadowBlur={shadow.blur}
                shadowColor={shadow.color}
                shadowOpacity={shadow.opacity}
                cornerRadius={cornerRadius}
                listening={false}
              />
            )
          })}
        </Group>
      )
    }

    // Image fill + single/no shadow
    return (
      <Rect
        id={element.id}
        x={element.x}
        y={element.y}
        width={element.width}
        height={element.height}
        rotation={element.rotation}
        scaleX={element.scaleX}
        scaleY={element.scaleY}
        {...imgFillProps}
        opacity={element.opacity * imageFill.opacity}
        stroke={stroke?.color}
        strokeWidth={stroke?.width || 0}
        dash={stroke?.dash}
        {...effectsProps}
        cornerRadius={cornerRadius}
        draggable={isDraggable}
        onClick={handleClick}
        onTap={handleClick}
        onDragEnd={handleDragEnd}
        onTransformEnd={handleTransformEnd}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        globalCompositeOperation={globalCompositeOperation}
      />
    )
  }

  // Single fill with multiple shadows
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
            <Rect
              key={index}
              width={element.width}
              height={element.height}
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
              cornerRadius={cornerRadius}
              listening={false}
            />
          )
        })}
      </Group>
    )
  }

  // Single fill
  return (
    <Rect
      id={element.id}
      x={element.x}
      y={element.y}
      width={element.width}
      height={element.height}
      rotation={element.rotation}
        scaleX={element.scaleX}
        scaleY={element.scaleY}
      {...fillProps}
      stroke={stroke?.color}
      strokeWidth={stroke?.width || 0}
      dash={stroke?.dash}
      {...effectsProps}
      cornerRadius={cornerRadius}
      draggable={isDraggable}
      onClick={handleClick}
      onTap={handleClick}
      onDragEnd={handleDragEnd}
      onTransformEnd={handleTransformEnd}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      globalCompositeOperation={globalCompositeOperation}
    />
  )
}
