import { Layer, Line, Text, Rect, Group } from 'react-konva'
import { useEditorStore } from '@/stores'
import { findNearestElements } from '@/lib/measurements'

/**
 * Measurements - показывает расстояния между элементами при Alt + Hover
 * Как Dev Mode в Figma
 */
export function Measurements() {
  const hoveredElementId = useEditorStore((s) => s.hoveredElementId)
  const altPressed = useEditorStore((s) => s.altPressed)
  const elements = useEditorStore((s) => s.elements)
  const zoom = useEditorStore((s) => s.zoom)
  const panX = useEditorStore((s) => s.panX)
  const panY = useEditorStore((s) => s.panY)

  // Only show if Alt is pressed and an element is hovered
  if (!altPressed || !hoveredElementId) return null

  const hoveredElement = elements[hoveredElementId]
  if (!hoveredElement) return null

  // Find nearest elements in all directions
  const nearest = findNearestElements(hoveredElement, elements)

  // Helper to render measurement line with distance text
  const renderMeasurement = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    distance: number,
    direction: 'horizontal' | 'vertical'
  ) => {
    const textX = direction === 'horizontal' ? (x1 + x2) / 2 : x1
    const textY = direction === 'vertical' ? (y1 + y2) / 2 : y1
    const text = `${Math.round(distance)}px`
    const fontSize = 11 / zoom // Scale font size with zoom
    const padding = 2 / zoom

    // Approximate text width (rough estimate)
    const textWidth = text.length * (fontSize * 0.6)
    const textHeight = fontSize * 1.2

    return (
      <Group key={`measurement-${x1}-${y1}-${x2}-${y2}`}>
        {/* Measurement line */}
        <Line
          points={[x1, y1, x2, y2]}
          stroke="#FF0000"
          strokeWidth={1 / zoom}
          listening={false}
        />

        {/* Background for text */}
        <Rect
          x={textX - textWidth / 2 - padding}
          y={textY - textHeight / 2 - padding}
          width={textWidth + padding * 2}
          height={textHeight + padding * 2}
          fill="#FFFFFF"
          listening={false}
        />

        {/* Distance text */}
        <Text
          text={text}
          x={textX - textWidth / 2}
          y={textY - textHeight / 2}
          fontSize={fontSize}
          fontFamily="Monaco, Courier New, monospace"
          fill="#000000"
          listening={false}
        />
      </Group>
    )
  }

  // Helper to render element dimensions
  const renderDimensions = (element: typeof hoveredElement) => {
    const width = Math.round(element.width)
    const height = Math.round(element.height)
    const text = `${width} × ${height}`
    const fontSize = 11 / zoom
    const padding = 2 / zoom

    const textWidth = text.length * (fontSize * 0.6)
    const textHeight = fontSize * 1.2

    // Position at center of element
    const textX = element.x + element.width / 2
    const textY = element.y + element.height / 2

    return (
      <Group key="dimensions">
        {/* Background for text */}
        <Rect
          x={textX - textWidth / 2 - padding}
          y={textY - textHeight / 2 - padding}
          width={textWidth + padding * 2}
          height={textHeight + padding * 2}
          fill="#FFFFFF"
          listening={false}
        />

        {/* Dimensions text */}
        <Text
          text={text}
          x={textX - textWidth / 2}
          y={textY - textHeight / 2}
          fontSize={fontSize}
          fontFamily="Monaco, Courier New, monospace"
          fill="#000000"
          listening={false}
        />
      </Group>
    )
  }

  const measurements = []

  // Top measurement
  if (nearest.top) {
    const targetTop = hoveredElement.y
    const nearestBottom = nearest.top.element.y + nearest.top.element.height
    const x = hoveredElement.x + hoveredElement.width / 2

    measurements.push(
      renderMeasurement(x, nearestBottom, x, targetTop, nearest.top.distance, 'vertical')
    )
  }

  // Bottom measurement
  if (nearest.bottom) {
    const targetBottom = hoveredElement.y + hoveredElement.height
    const nearestTop = nearest.bottom.element.y
    const x = hoveredElement.x + hoveredElement.width / 2

    measurements.push(
      renderMeasurement(x, targetBottom, x, nearestTop, nearest.bottom.distance, 'vertical')
    )
  }

  // Left measurement
  if (nearest.left) {
    const targetLeft = hoveredElement.x
    const nearestRight = nearest.left.element.x + nearest.left.element.width
    const y = hoveredElement.y + hoveredElement.height / 2

    measurements.push(
      renderMeasurement(nearestRight, y, targetLeft, y, nearest.left.distance, 'horizontal')
    )
  }

  // Right measurement
  if (nearest.right) {
    const targetRight = hoveredElement.x + hoveredElement.width
    const nearestLeft = nearest.right.element.x
    const y = hoveredElement.y + hoveredElement.height / 2

    measurements.push(
      renderMeasurement(targetRight, y, nearestLeft, y, nearest.right.distance, 'horizontal')
    )
  }

  // Element dimensions
  measurements.push(renderDimensions(hoveredElement))

  return (
    <Layer listening={false} x={panX} y={panY} scaleX={zoom} scaleY={zoom}>
      {measurements}
    </Layer>
  )
}
