import { memo } from 'react'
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

  return (
    <Group onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      <Renderer element={element} isSelected={isSelected} />
    </Group>
  )
})
