import { memo, useCallback } from 'react'
import { Group } from 'react-konva'
import { useEditorStore } from '@/stores'
import type { Element } from '../types'
import { RectangleRenderer } from './RectangleRenderer'
import { EllipseRenderer } from './EllipseRenderer'
import { FrameRenderer } from './FrameRenderer'
import { LineRenderer } from './LineRenderer'
import { PolygonRenderer } from './PolygonRenderer'
import { StarRenderer } from './StarRenderer'
import { ArcRenderer } from './ArcRenderer'
import { TextRenderer } from './TextRenderer'
import { ImageRenderer } from './ImageRenderer'
import { GroupRenderer } from './GroupRenderer'
import { PathRenderer } from './PathRenderer'
import { ComponentRenderer } from './ComponentRenderer'
import { InstanceRenderer } from './InstanceRenderer'
import { ComponentSetRenderer } from './ComponentSetRenderer'

export interface ElementRendererProps {
  element: Element
  isSelected: boolean
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const rendererMap: Record<string, React.FC<any>> = {
  rectangle: RectangleRenderer,
  ellipse: EllipseRenderer,
  frame: FrameRenderer,
  line: LineRenderer,
  polygon: PolygonRenderer,
  star: StarRenderer,
  arc: ArcRenderer,
  text: TextRenderer,
  image: ImageRenderer,
  group: GroupRenderer,
  path: PathRenderer,
  component: ComponentRenderer,
  instance: InstanceRenderer,
  'component-set': ComponentSetRenderer,
}

export const ElementRenderer = memo(function ElementRenderer({
  element,
  isSelected,
}: ElementRendererProps) {
  const setHoveredElement = useEditorStore((s) => s.setHoveredElement)
  const selectSimilar = useEditorStore((s) => s.selectSimilar)
  const currentTool = useEditorStore((s) => s.currentTool)

  if (!element.visible) {
    return null
  }

  const Renderer = rendererMap[element.type]

  if (!Renderer) {
    console.warn(`Unknown element type: ${element.type}`)
    return null
  }

  const handleMouseEnter = () => {
    setHoveredElement(element.id)
  }

  const handleMouseLeave = () => {
    setHoveredElement(null)
  }

  // Intercept clicks for smart selection (Ctrl+Click)
  const handleClick = useCallback((e: any) => {
    // Only handle smart selection, let individual renderers handle normal selection
    if (element.locked || currentTool !== 'select') return

    const isCtrl = e.evt.ctrlKey || e.evt.metaKey
    const isAlt = e.evt.altKey
    const isShift = e.evt.shiftKey

    // Smart Selection modes
    if (isCtrl && !isAlt && !isShift) {
      // Ctrl+Click - full smart selection (type + size + color + stroke)
      e.cancelBubble = true
      selectSimilar(element.id, 'full', false)
    } else if (isCtrl && isAlt && !isShift) {
      // Alt+Ctrl+Click - color-only smart selection
      e.cancelBubble = true
      selectSimilar(element.id, 'color-only', false)
    } else if (isCtrl && !isAlt && isShift) {
      // Shift+Ctrl+Click - add similar to selection
      e.cancelBubble = true
      selectSimilar(element.id, 'full', true)
    }
    // Otherwise, let the renderer handle normal selection
  }, [element.id, element.locked, currentTool, selectSimilar])

  return (
    <Group
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      onTap={handleClick}
    >
      <Renderer element={element} isSelected={isSelected} />
    </Group>
  )
})
