import type { Point, PathElement } from '@/features/elements/types'
import { Bezier } from 'bezier-js'

/**
 * Генерация SVG path data из PathElement
 */
export function generateSVGPath(element: PathElement): string {
  if (element.points.length === 0) return ''

  const { points, controlPoints, closed } = element
  let pathData = `M ${points[0].x} ${points[0].y}`

  for (let i = 1; i < points.length; i++) {
    const prevPoint = points[i - 1]
    const currentPoint = points[i]
    const prevCP = controlPoints[i - 1]
    const currentCP = controlPoints[i]

    // Check if we have control points for a bezier curve
    if (prevCP?.cp2 || currentCP?.cp1) {
      // Cubic Bezier curve
      const cp1 = prevCP?.cp2 || prevPoint
      const cp2 = currentCP?.cp1 || currentPoint

      pathData += ` C ${cp1.x} ${cp1.y}, ${cp2.x} ${cp2.y}, ${currentPoint.x} ${currentPoint.y}`
    } else {
      // Straight line
      pathData += ` L ${currentPoint.x} ${currentPoint.y}`
    }
  }

  if (closed) {
    pathData += ' Z'
  }

  return pathData
}

/**
 * Вычислить точку на Bezier кривой в позиции t (0-1)
 */
export function getPointOnBezier(
  p0: Point,
  cp1: Point,
  cp2: Point,
  p1: Point,
  t: number
): Point {
  const bezier = new Bezier([
    { x: p0.x, y: p0.y },
    { x: cp1.x, y: cp1.y },
    { x: cp2.x, y: cp2.y },
    { x: p1.x, y: p1.y },
  ])

  const point = bezier.get(t)
  return { x: point.x, y: point.y }
}

/**
 * Разбить Bezier кривую на две части в позиции t
 */
export function subdivideBezier(
  p0: Point,
  cp1: Point,
  cp2: Point,
  p1: Point,
  t: number
): {
  left: { p0: Point; cp1: Point; cp2: Point; p1: Point }
  right: { p0: Point; cp1: Point; cp2: Point; p1: Point }
} {
  const bezier = new Bezier([
    { x: p0.x, y: p0.y },
    { x: cp1.x, y: cp1.y },
    { x: cp2.x, y: cp2.y },
    { x: p1.x, y: p1.y },
  ])

  const split = bezier.split(t)

  return {
    left: {
      p0: { x: split.left.points[0].x, y: split.left.points[0].y },
      cp1: { x: split.left.points[1].x, y: split.left.points[1].y },
      cp2: { x: split.left.points[2].x, y: split.left.points[2].y },
      p1: { x: split.left.points[3].x, y: split.left.points[3].y },
    },
    right: {
      p0: { x: split.right.points[0].x, y: split.right.points[0].y },
      cp1: { x: split.right.points[1].x, y: split.right.points[1].y },
      cp2: { x: split.right.points[2].x, y: split.right.points[2].y },
      p1: { x: split.right.points[3].x, y: split.right.points[3].y },
    },
  }
}

/**
 * Зеркалировать control handle относительно anchor point
 */
export function mirrorHandle(handle: Point, anchor: Point, preserveLength = true): Point {
  const dx = anchor.x - handle.x
  const dy = anchor.y - handle.y

  if (preserveLength) {
    // Сохранить расстояние (symmetric mirroring)
    return {
      x: anchor.x + dx,
      y: anchor.y + dy,
    }
  } else {
    // Только угол (angle-only mirroring)
    const angle = Math.atan2(dy, dx)
    const length = Math.sqrt(dx * dx + dy * dy)
    return {
      x: anchor.x + Math.cos(angle) * length,
      y: anchor.y + Math.sin(angle) * length,
    }
  }
}

/**
 * Вычислить control points для Bend Tool
 * Когда пользователь тянет прямой segment, создаем curve
 */
export function calculateBendControlPoints(
  p0: Point,
  p1: Point,
  bendPoint: Point
): { cp1: Point; cp2: Point } {
  // Вычислить perpendicular projection
  const dx = p1.x - p0.x
  const dy = p1.y - p0.y
  const segmentLength = Math.sqrt(dx * dx + dy * dy)

  // Normalize direction
  const nx = dx / segmentLength
  const ny = dy / segmentLength

  // Perpendicular vector
  const px = -ny
  const py = nx

  // Project bend point onto segment
  const toBend = { x: bendPoint.x - p0.x, y: bendPoint.y - p0.y }
  const dotProduct = toBend.x * nx + toBend.y * ny
  const projection = { x: p0.x + nx * dotProduct, y: p0.y + ny * dotProduct }

  // Distance from segment to bend point
  const dist = Math.sqrt(
    Math.pow(bendPoint.x - projection.x, 2) + Math.pow(bendPoint.y - projection.y, 2)
  )

  // Determine which side of the line
  const cross = dx * (bendPoint.y - p0.y) - dy * (bendPoint.x - p0.x)
  const sign = cross >= 0 ? 1 : -1

  // Control points at 1/3 and 2/3 along the segment
  const t1 = 0.33
  const t2 = 0.67

  const cp1 = {
    x: p0.x + nx * segmentLength * t1 + px * dist * sign,
    y: p0.y + ny * segmentLength * t1 + py * dist * sign,
  }

  const cp2 = {
    x: p0.x + nx * segmentLength * t2 + px * dist * sign,
    y: p0.y + ny * segmentLength * t2 + py * dist * sign,
  }

  return { cp1, cp2 }
}

/**
 * Конвертировать прямой segment в Bezier curve
 */
export function convertLineToCurve(p0: Point, p1: Point): { cp1: Point; cp2: Point } {
  // Создать symmetric control points на 1/3 расстояния от каждой точки
  const dx = p1.x - p0.x
  const dy = p1.y - p0.y

  return {
    cp1: {
      x: p0.x + dx * 0.33,
      y: p0.y + dy * 0.33,
    },
    cp2: {
      x: p0.x + dx * 0.67,
      y: p0.y + dy * 0.67,
    },
  }
}

/**
 * Вычислить расстояние от точки до Bezier кривой
 */
export function distanceToBezie(
  point: Point,
  p0: Point,
  cp1: Point,
  cp2: Point,
  p1: Point
): number {
  const bezier = new Bezier([
    { x: p0.x, y: p0.y },
    { x: cp1.x, y: cp1.y },
    { x: cp2.x, y: cp2.y },
    { x: p1.x, y: p1.y },
  ])

  const projected = bezier.project({ x: point.x, y: point.y })
  return projected.d ?? Infinity
}

/**
 * Вычислить bounds PathElement
 */
export function calculatePathBounds(element: PathElement): {
  x: number
  y: number
  width: number
  height: number
} {
  if (element.points.length === 0) {
    return { x: element.x, y: element.y, width: 0, height: 0 }
  }

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  // Include all anchor points
  element.points.forEach((point) => {
    const absX = element.x + point.x
    const absY = element.y + point.y
    minX = Math.min(minX, absX)
    minY = Math.min(minY, absY)
    maxX = Math.max(maxX, absX)
    maxY = Math.max(maxY, absY)
  })

  // Include control points
  Object.values(element.controlPoints).forEach((cp) => {
    if (cp.cp1) {
      const absX = element.x + cp.cp1.x
      const absY = element.y + cp.cp1.y
      minX = Math.min(minX, absX)
      minY = Math.min(minY, absY)
      maxX = Math.max(maxX, absX)
      maxY = Math.max(maxY, absY)
    }
    if (cp.cp2) {
      const absX = element.x + cp.cp2.x
      const absY = element.y + cp.cp2.y
      minX = Math.min(minX, absX)
      minY = Math.min(minY, absY)
      maxX = Math.max(maxX, absX)
      maxY = Math.max(maxY, absY)
    }
  })

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  }
}

/**
 * Создать symmetric control handles при drag
 */
export function createSymmetricHandles(anchor: Point, dragPoint: Point): {
  cp1: Point
  cp2: Point
} {
  const dx = dragPoint.x - anchor.x
  const dy = dragPoint.y - anchor.y

  return {
    cp1: { x: anchor.x - dx, y: anchor.y - dy },
    cp2: { x: dragPoint.x, y: dragPoint.y },
  }
}
