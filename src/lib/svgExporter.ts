import type {
  Element,
  RectangleElement,
  LineElement,
  PolygonElement,
  StarElement,
  ArcElement,
  PathElement,
  Fill,
  Stroke,
} from '@/features/elements/types'

/**
 * Export elements to SVG string
 */
export function exportToSVG(elements: Element[], options?: { width?: number; height?: number }): string {
  // Calculate bounding box
  const bounds = calculateBounds(elements)

  const width = options?.width || bounds.width + 40
  const height = options?.height || bounds.height + 40
  const offsetX = -bounds.minX + 20
  const offsetY = -bounds.minY + 20

  const svgElements = elements
    .filter((el) => el.visible && !el.isMask)
    .map((el) => elementToSVG(el, offsetX, offsetY))
    .filter(Boolean)
    .join('\n  ')

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  ${svgElements}
</svg>`
}

function calculateBounds(elements: Element[]): {
  minX: number
  minY: number
  width: number
  height: number
} {
  if (elements.length === 0) {
    return { minX: 0, minY: 0, width: 100, height: 100 }
  }

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  for (const el of elements) {
    if (!el.visible || el.isMask) continue

    minX = Math.min(minX, el.x)
    minY = Math.min(minY, el.y)
    maxX = Math.max(maxX, el.x + el.width)
    maxY = Math.max(maxY, el.y + el.height)
  }

  return {
    minX: minX === Infinity ? 0 : minX,
    minY: minY === Infinity ? 0 : minY,
    width: maxX - minX || 100,
    height: maxY - minY || 100,
  }
}

function elementToSVG(element: Element, offsetX: number, offsetY: number): string {
  const x = element.x + offsetX
  const y = element.y + offsetY

  const fillAttr = getFillAttribute(element.fills)
  const strokeAttr = getStrokeAttribute(element.strokes)
  const opacityAttr = element.opacity < 1 ? ` opacity="${element.opacity}"` : ''
  const transformAttr = element.rotation !== 0
    ? ` transform="rotate(${element.rotation} ${x + element.width / 2} ${y + element.height / 2})"`
    : ''

  switch (element.type) {
    case 'rectangle': {
      const rect = element as RectangleElement
      const rx = rect.cornerRadius?.topLeft || 0
      const rxAttr = rx > 0 ? ` rx="${rx}"` : ''
      return `<rect x="${x}" y="${y}" width="${element.width}" height="${element.height}"${rxAttr}${fillAttr}${strokeAttr}${opacityAttr}${transformAttr}/>`
    }

    case 'ellipse': {
      const cx = x + element.width / 2
      const cy = y + element.height / 2
      const rx = element.width / 2
      const ry = element.height / 2
      return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${fillAttr}${strokeAttr}${opacityAttr}${transformAttr}/>`
    }

    case 'line': {
      const line = element as LineElement
      if (!line.points || line.points.length < 2) return ''
      const x1 = x + line.points[0].x
      const y1 = y + line.points[0].y
      const x2 = x + line.points[1].x
      const y2 = y + line.points[1].y
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${strokeAttr}${opacityAttr}${transformAttr}/>`
    }

    case 'polygon': {
      const poly = element as PolygonElement
      if (!poly.points || poly.points.length < 3) return ''
      const points = poly.points.map((p) => `${x + p.x},${y + p.y}`).join(' ')
      const tag = poly.closed ? 'polygon' : 'polyline'
      return `<${tag} points="${points}"${fillAttr}${strokeAttr}${opacityAttr}${transformAttr}/>`
    }

    case 'star': {
      const star = element as StarElement
      if (!star.points || star.points.length < 3) return ''
      const points = star.points.map((p) => `${x + p.x},${y + p.y}`).join(' ')
      return `<polygon points="${points}"${fillAttr}${strokeAttr}${opacityAttr}${transformAttr}/>`
    }

    case 'arc': {
      const arc = element as ArcElement
      return arcToSVGPath(arc, x, y, fillAttr, strokeAttr, opacityAttr, transformAttr)
    }

    case 'path': {
      const path = element as PathElement
      const d = pathToSVGPath(path, x, y)
      if (!d) return ''
      return `<path d="${d}"${fillAttr}${strokeAttr}${opacityAttr}${transformAttr}/>`
    }

    default:
      return ''
  }
}

function getFillAttribute(fills: Fill[]): string {
  if (fills.length === 0) {
    return ' fill="none"'
  }

  const fill = fills[0]
  if (fill.type === 'solid') {
    const opacityAttr = fill.opacity < 1 ? ` fill-opacity="${fill.opacity}"` : ''
    return ` fill="${fill.color}"${opacityAttr}`
  }

  // For gradients, we'd need to create defs - for now use first stop color
  if (fill.type === 'linear-gradient' || fill.type === 'radial-gradient') {
    const firstStop = fill.stops[0]
    if (firstStop) {
      return ` fill="${firstStop.color}" fill-opacity="${firstStop.opacity * fill.opacity}"`
    }
  }

  return ' fill="none"'
}

function getStrokeAttribute(strokes: Stroke[]): string {
  if (strokes.length === 0) {
    return ''
  }

  const stroke = strokes[0]
  let attr = ` stroke="${stroke.color}" stroke-width="${stroke.width}"`

  if (stroke.opacity < 1) {
    attr += ` stroke-opacity="${stroke.opacity}"`
  }

  if (stroke.dash && stroke.dash.length > 0) {
    attr += ` stroke-dasharray="${stroke.dash.join(' ')}"`
  }

  if (stroke.cap !== 'butt') {
    attr += ` stroke-linecap="${stroke.cap}"`
  }

  if (stroke.join !== 'miter') {
    attr += ` stroke-linejoin="${stroke.join}"`
  }

  return attr
}

function arcToSVGPath(
  arc: ArcElement,
  x: number,
  y: number,
  fillAttr: string,
  strokeAttr: string,
  opacityAttr: string,
  transformAttr: string
): string {
  const cx = x + arc.width / 2
  const cy = y + arc.height / 2
  const outerRadius = Math.min(arc.width, arc.height) / 2
  const innerRadius = outerRadius * arc.innerRadius

  const startRad = (arc.startAngle * Math.PI) / 180
  const endRad = (arc.endAngle * Math.PI) / 180

  const startX = cx + outerRadius * Math.cos(startRad)
  const startY = cy + outerRadius * Math.sin(startRad)
  const endX = cx + outerRadius * Math.cos(endRad)
  const endY = cy + outerRadius * Math.sin(endRad)

  const largeArcFlag = Math.abs(arc.endAngle - arc.startAngle) > 180 ? 1 : 0

  let d: string
  if (innerRadius > 0) {
    // Donut shape
    const innerStartX = cx + innerRadius * Math.cos(endRad)
    const innerStartY = cy + innerRadius * Math.sin(endRad)
    const innerEndX = cx + innerRadius * Math.cos(startRad)
    const innerEndY = cy + innerRadius * Math.sin(startRad)

    d = `M ${startX} ${startY} A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${endX} ${endY} L ${innerStartX} ${innerStartY} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${innerEndX} ${innerEndY} Z`
  } else {
    // Pie shape
    d = `M ${cx} ${cy} L ${startX} ${startY} A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${endX} ${endY} Z`
  }

  return `<path d="${d}"${fillAttr}${strokeAttr}${opacityAttr}${transformAttr}/>`
}

function pathToSVGPath(path: PathElement, offsetX: number, offsetY: number): string {
  if (!path.points || path.points.length === 0) return ''

  const commands: string[] = []
  const points = path.points

  // Move to first point
  commands.push(`M ${offsetX + points[0].x} ${offsetY + points[0].y}`)

  // Draw to subsequent points
  for (let i = 1; i < points.length; i++) {
    const p = points[i]
    const prevCp = path.controlPoints[i - 1]
    const cp = path.controlPoints[i]

    if (prevCp?.cp2 && cp?.cp1) {
      // Cubic bezier
      commands.push(
        `C ${offsetX + prevCp.cp2.x} ${offsetY + prevCp.cp2.y} ${offsetX + cp.cp1.x} ${offsetY + cp.cp1.y} ${offsetX + p.x} ${offsetY + p.y}`
      )
    } else if (prevCp?.cp2) {
      // Quadratic bezier (using cp2 as control point)
      commands.push(
        `Q ${offsetX + prevCp.cp2.x} ${offsetY + prevCp.cp2.y} ${offsetX + p.x} ${offsetY + p.y}`
      )
    } else if (cp?.cp1) {
      // Quadratic bezier (using cp1 as control point)
      commands.push(
        `Q ${offsetX + cp.cp1.x} ${offsetY + cp.cp1.y} ${offsetX + p.x} ${offsetY + p.y}`
      )
    } else {
      // Line
      commands.push(`L ${offsetX + p.x} ${offsetY + p.y}`)
    }
  }

  // Close path if needed
  if (path.closed) {
    commands.push('Z')
  }

  return commands.join(' ')
}

/**
 * Download SVG file
 */
export function downloadSVG(elements: Element[], filename: string = 'export.svg') {
  const svgContent = exportToSVG(elements)
  const blob = new Blob([svgContent], { type: 'image/svg+xml' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  URL.revokeObjectURL(url)
}
