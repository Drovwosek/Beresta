import { parse } from 'svg-parser'
import type { Element, Point, Fill, Stroke } from '@/features/elements/types'

interface ParsedNode {
  type: string
  tagName?: string
  properties?: Record<string, string | number>
  children?: ParsedNode[]
  value?: string
}

/**
 * Parse SVG string and convert to our element types
 */
export function parseSVG(svgString: string): Partial<Element>[] {
  const elements: Partial<Element>[] = []

  try {
    const parsed = parse(svgString) as ParsedNode

    // Find svg root
    const svgRoot = findNode(parsed, 'svg')
    if (!svgRoot) return []

    // Process all children
    if (svgRoot.children) {
      processNodes(svgRoot.children, elements, 0, 0)
    }
  } catch (error) {
    console.error('Error parsing SVG:', error)
  }

  return elements
}

function findNode(node: ParsedNode, tagName: string): ParsedNode | null {
  if (node.tagName === tagName) return node
  if (node.children) {
    for (const child of node.children) {
      const found = findNode(child, tagName)
      if (found) return found
    }
  }
  return null
}

function processNodes(nodes: ParsedNode[], elements: Partial<Element>[], offsetX: number, offsetY: number) {
  for (const node of nodes) {
    if (node.type !== 'element') continue

    const props = node.properties || {}
    const fill = parseFill(props)
    const stroke = parseStroke(props)

    switch (node.tagName) {
      case 'rect': {
        const x = parseFloat(String(props.x || 0)) + offsetX
        const y = parseFloat(String(props.y || 0)) + offsetY
        const width = parseFloat(String(props.width || 0))
        const height = parseFloat(String(props.height || 0))
        const rx = parseFloat(String(props.rx || 0))

        elements.push({
          type: 'rectangle',
          name: `Rectangle`,
          x,
          y,
          width,
          height,
          rotation: 0,
          fills: fill ? [fill] : [],
          strokes: stroke ? [stroke] : [],
          cornerRadius: {
            topLeft: rx,
            topRight: rx,
            bottomRight: rx,
            bottomLeft: rx,
            uniform: true,
          },
        })
        break
      }

      case 'circle': {
        const cx = parseFloat(String(props.cx || 0))
        const cy = parseFloat(String(props.cy || 0))
        const r = parseFloat(String(props.r || 0))

        elements.push({
          type: 'ellipse',
          name: `Circle`,
          x: cx - r + offsetX,
          y: cy - r + offsetY,
          width: r * 2,
          height: r * 2,
          rotation: 0,
          fills: fill ? [fill] : [],
          strokes: stroke ? [stroke] : [],
        })
        break
      }

      case 'ellipse': {
        const cx = parseFloat(String(props.cx || 0))
        const cy = parseFloat(String(props.cy || 0))
        const rx = parseFloat(String(props.rx || 0))
        const ry = parseFloat(String(props.ry || 0))

        elements.push({
          type: 'ellipse',
          name: `Ellipse`,
          x: cx - rx + offsetX,
          y: cy - ry + offsetY,
          width: rx * 2,
          height: ry * 2,
          rotation: 0,
          fills: fill ? [fill] : [],
          strokes: stroke ? [stroke] : [],
        })
        break
      }

      case 'line': {
        const x1 = parseFloat(String(props.x1 || 0)) + offsetX
        const y1 = parseFloat(String(props.y1 || 0)) + offsetY
        const x2 = parseFloat(String(props.x2 || 0)) + offsetX
        const y2 = parseFloat(String(props.y2 || 0)) + offsetY

        const minX = Math.min(x1, x2)
        const minY = Math.min(y1, y2)

        elements.push({
          type: 'line',
          name: `Line`,
          x: minX,
          y: minY,
          width: Math.abs(x2 - x1),
          height: Math.abs(y2 - y1),
          rotation: 0,
          fills: [],
          strokes: stroke ? [stroke] : [{ color: '#000000', width: 1, opacity: 1, align: 'center', cap: 'round', join: 'round' }],
          points: [
            { x: x1 - minX, y: y1 - minY },
            { x: x2 - minX, y: y2 - minY },
          ],
        })
        break
      }

      case 'polyline':
      case 'polygon': {
        const pointsStr = String(props.points || '')
        const points = parsePoints(pointsStr)

        if (points.length > 0) {
          const bounds = getBounds(points)
          const normalizedPoints = points.map((p) => ({
            x: p.x - bounds.minX,
            y: p.y - bounds.minY,
          }))

          elements.push({
            type: 'polygon',
            name: node.tagName === 'polygon' ? 'Polygon' : 'Polyline',
            x: bounds.minX + offsetX,
            y: bounds.minY + offsetY,
            width: bounds.width,
            height: bounds.height,
            rotation: 0,
            fills: fill ? [fill] : [],
            strokes: stroke ? [stroke] : [],
            points: normalizedPoints,
            closed: node.tagName === 'polygon',
            sides: normalizedPoints.length,
          })
        }
        break
      }

      case 'path': {
        const d = String(props.d || '')
        const pathPoints = parsePathData(d)

        if (pathPoints.length > 0) {
          const bounds = getBounds(pathPoints)
          const normalizedPoints = pathPoints.map((p) => ({
            x: p.x - bounds.minX,
            y: p.y - bounds.minY,
          }))

          // Check if path is closed
          const isClosed = d.toLowerCase().includes('z')

          elements.push({
            type: 'path',
            name: `Path`,
            x: bounds.minX + offsetX,
            y: bounds.minY + offsetY,
            width: bounds.width,
            height: bounds.height,
            rotation: 0,
            fills: fill ? [fill] : [],
            strokes: stroke ? [stroke] : [],
            points: normalizedPoints,
            closed: isClosed,
            controlPoints: {},
          })
        }
        break
      }

      case 'g': {
        // Group - process children with transform offset
        const transform = String(props.transform || '')
        let groupOffsetX = 0
        let groupOffsetY = 0

        // Parse translate transform
        const translateMatch = transform.match(/translate\(([^,)]+),?\s*([^)]*)\)/)
        if (translateMatch) {
          groupOffsetX = parseFloat(translateMatch[1]) || 0
          groupOffsetY = parseFloat(translateMatch[2]) || 0
        }

        if (node.children) {
          processNodes(node.children, elements, offsetX + groupOffsetX, offsetY + groupOffsetY)
        }
        break
      }
    }
  }
}

function parseFill(props: Record<string, string | number>): Fill | null {
  const fillColor = String(props.fill || '')

  if (!fillColor || fillColor === 'none') {
    return null
  }

  const opacity = parseFloat(String(props['fill-opacity'] || props.opacity || 1))

  return {
    type: 'solid',
    color: normalizeColor(fillColor),
    opacity,
  }
}

function parseStroke(props: Record<string, string | number>): Stroke | null {
  const strokeColor = String(props.stroke || '')

  if (!strokeColor || strokeColor === 'none') {
    return null
  }

  const width = parseFloat(String(props['stroke-width'] || 1))
  const opacity = parseFloat(String(props['stroke-opacity'] || props.opacity || 1))

  // Parse dash array
  const dashArray = String(props['stroke-dasharray'] || '')
  let dash: number[] | undefined
  if (dashArray && dashArray !== 'none') {
    dash = dashArray.split(/[,\s]+/).map((n) => parseFloat(n))
  }

  return {
    color: normalizeColor(strokeColor),
    width,
    opacity,
    align: 'center',
    cap: 'round',
    join: 'round',
    dash,
  }
}

function normalizeColor(color: string): string {
  // Handle common color names
  const colorMap: Record<string, string> = {
    black: '#000000',
    white: '#FFFFFF',
    red: '#FF0000',
    green: '#00FF00',
    blue: '#0000FF',
    yellow: '#FFFF00',
    cyan: '#00FFFF',
    magenta: '#FF00FF',
    gray: '#808080',
    grey: '#808080',
  }

  if (colorMap[color.toLowerCase()]) {
    return colorMap[color.toLowerCase()]
  }

  // Handle rgb/rgba
  const rgbMatch = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/)
  if (rgbMatch) {
    const r = parseInt(rgbMatch[1]).toString(16).padStart(2, '0')
    const g = parseInt(rgbMatch[2]).toString(16).padStart(2, '0')
    const b = parseInt(rgbMatch[3]).toString(16).padStart(2, '0')
    return `#${r}${g}${b}`.toUpperCase()
  }

  // Assume it's already a hex color
  return color.startsWith('#') ? color.toUpperCase() : `#${color}`.toUpperCase()
}

function parsePoints(pointsStr: string): Point[] {
  const points: Point[] = []
  const pairs = pointsStr.trim().split(/[\s,]+/)

  for (let i = 0; i < pairs.length; i += 2) {
    const x = parseFloat(pairs[i])
    const y = parseFloat(pairs[i + 1])
    if (!isNaN(x) && !isNaN(y)) {
      points.push({ x, y })
    }
  }

  return points
}

/**
 * Parse SVG path data (simplified - handles M, L, H, V, Z commands)
 * Does not fully support curves yet
 */
function parsePathData(d: string): Point[] {
  const points: Point[] = []
  let currentX = 0
  let currentY = 0

  // Tokenize path data
  const tokens = d.match(/[MmLlHhVvCcSsQqTtAaZz]|[-+]?[\d.]+/g) || []

  let i = 0
  while (i < tokens.length) {
    const cmd = tokens[i]

    switch (cmd) {
      case 'M': // Move to (absolute)
        currentX = parseFloat(tokens[++i])
        currentY = parseFloat(tokens[++i])
        points.push({ x: currentX, y: currentY })
        break

      case 'm': // Move to (relative)
        currentX += parseFloat(tokens[++i])
        currentY += parseFloat(tokens[++i])
        points.push({ x: currentX, y: currentY })
        break

      case 'L': // Line to (absolute)
        currentX = parseFloat(tokens[++i])
        currentY = parseFloat(tokens[++i])
        points.push({ x: currentX, y: currentY })
        break

      case 'l': // Line to (relative)
        currentX += parseFloat(tokens[++i])
        currentY += parseFloat(tokens[++i])
        points.push({ x: currentX, y: currentY })
        break

      case 'H': // Horizontal line (absolute)
        currentX = parseFloat(tokens[++i])
        points.push({ x: currentX, y: currentY })
        break

      case 'h': // Horizontal line (relative)
        currentX += parseFloat(tokens[++i])
        points.push({ x: currentX, y: currentY })
        break

      case 'V': // Vertical line (absolute)
        currentY = parseFloat(tokens[++i])
        points.push({ x: currentX, y: currentY })
        break

      case 'v': // Vertical line (relative)
        currentY += parseFloat(tokens[++i])
        points.push({ x: currentX, y: currentY })
        break

      case 'C': // Cubic bezier (absolute) - skip control points, just get end point
        i += 4 // Skip control points
        currentX = parseFloat(tokens[++i])
        currentY = parseFloat(tokens[++i])
        points.push({ x: currentX, y: currentY })
        break

      case 'c': // Cubic bezier (relative)
        i += 4 // Skip control points
        currentX += parseFloat(tokens[++i])
        currentY += parseFloat(tokens[++i])
        points.push({ x: currentX, y: currentY })
        break

      case 'S': // Smooth cubic bezier (absolute)
        i += 2 // Skip control point
        currentX = parseFloat(tokens[++i])
        currentY = parseFloat(tokens[++i])
        points.push({ x: currentX, y: currentY })
        break

      case 's': // Smooth cubic bezier (relative)
        i += 2 // Skip control point
        currentX += parseFloat(tokens[++i])
        currentY += parseFloat(tokens[++i])
        points.push({ x: currentX, y: currentY })
        break

      case 'Q': // Quadratic bezier (absolute)
        i += 2 // Skip control point
        currentX = parseFloat(tokens[++i])
        currentY = parseFloat(tokens[++i])
        points.push({ x: currentX, y: currentY })
        break

      case 'q': // Quadratic bezier (relative)
        i += 2 // Skip control point
        currentX += parseFloat(tokens[++i])
        currentY += parseFloat(tokens[++i])
        points.push({ x: currentX, y: currentY })
        break

      case 'Z':
      case 'z':
        // Close path - no coordinates needed
        break

      default:
        // Check if it's a number (implicit command repetition)
        if (!isNaN(parseFloat(cmd))) {
          // Assume L command if in the middle of path
          currentX = parseFloat(cmd)
          currentY = parseFloat(tokens[++i])
          points.push({ x: currentX, y: currentY })
        }
    }

    i++
  }

  return points
}

function getBounds(points: Point[]): { minX: number; minY: number; width: number; height: number } {
  if (points.length === 0) {
    return { minX: 0, minY: 0, width: 0, height: 0 }
  }

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  for (const p of points) {
    minX = Math.min(minX, p.x)
    minY = Math.min(minY, p.y)
    maxX = Math.max(maxX, p.x)
    maxY = Math.max(maxY, p.y)
  }

  return {
    minX,
    minY,
    width: maxX - minX,
    height: maxY - minY,
  }
}
