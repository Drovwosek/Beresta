import { unify, subtract, intersect } from '@flatten-js/boolean-op'
import { Polygon, Point as FlattenPoint } from '@flatten-js/core'
import type { Element, Point } from '@/features/elements/types'

/**
 * Конвертирует элемент в Flatten.js Polygon для boolean операций
 */
export function elementToPolygon(element: Element): Polygon | null {
  const polygon = new Polygon()

  switch (element.type) {
    case 'rectangle': {
      const { x, y, width, height } = element
      const points = [
        [x, y],
        [x + width, y],
        [x + width, y + height],
        [x, y + height],
      ]
      polygon.addFace(points.map(([px, py]) => new FlattenPoint(px, py)))
      return polygon
    }

    case 'ellipse': {
      // Аппроксимируем эллипс полигоном с 32 точками
      const { x, y, width, height } = element
      const cx = x + width / 2
      const cy = y + height / 2
      const rx = width / 2
      const ry = height / 2
      const segments = 32
      const points: FlattenPoint[] = []

      for (let i = 0; i < segments; i++) {
        const angle = (i / segments) * Math.PI * 2
        const px = cx + rx * Math.cos(angle)
        const py = cy + ry * Math.sin(angle)
        points.push(new FlattenPoint(px, py))
      }

      polygon.addFace(points)
      return polygon
    }

    case 'polygon': {
      if (!element.points || element.points.length < 3) return null
      const points = element.points.map(
        (p) => new FlattenPoint(element.x + p.x, element.y + p.y)
      )
      polygon.addFace(points)
      return polygon
    }

    case 'star': {
      if (!element.points || element.points.length < 3) return null
      const points = element.points.map(
        (p) => new FlattenPoint(element.x + p.x, element.y + p.y)
      )
      polygon.addFace(points)
      return polygon
    }

    case 'arc': {
      // Аппроксимируем дугу полигоном
      const { x, y, width, height, startAngle, endAngle, innerRadius } = element
      const cx = x + width / 2
      const cy = y + height / 2
      const outerRadius = Math.min(width, height) / 2
      const innerR = outerRadius * innerRadius
      const segments = 32

      const angleSpan = endAngle - startAngle
      const points: FlattenPoint[] = []

      // Внешняя дуга
      for (let i = 0; i <= segments; i++) {
        const angle = ((startAngle + (i / segments) * angleSpan) * Math.PI) / 180
        const px = cx + outerRadius * Math.cos(angle)
        const py = cy + outerRadius * Math.sin(angle)
        points.push(new FlattenPoint(px, py))
      }

      // Внутренняя дуга (если donut)
      if (innerR > 0) {
        for (let i = segments; i >= 0; i--) {
          const angle = ((startAngle + (i / segments) * angleSpan) * Math.PI) / 180
          const px = cx + innerR * Math.cos(angle)
          const py = cy + innerR * Math.sin(angle)
          points.push(new FlattenPoint(px, py))
        }
      } else {
        // Для pie добавляем центр
        points.push(new FlattenPoint(cx, cy))
      }

      polygon.addFace(points)
      return polygon
    }

    case 'path': {
      // Для path используем только точки, игнорируя кривые Безье
      // Это упрощённая версия - для полной поддержки нужно аппроксимировать кривые
      if (!element.points || element.points.length < 3) return null
      if (!element.closed) return null // Boolean операции только для закрытых путей

      const points = element.points.map(
        (p) => new FlattenPoint(element.x + p.x, element.y + p.y)
      )
      polygon.addFace(points)
      return polygon
    }

    default:
      return null
  }
}

/**
 * Конвертирует Flatten.js Polygon обратно в точки для PathElement
 */
export function polygonToPoints(polygon: Polygon): Point[] {
  const points: Point[] = []

  for (const face of polygon.faces) {
    for (const edge of face) {
      points.push({ x: edge.start.x, y: edge.start.y })
    }
  }

  return points
}

/**
 * Получает bounding box из полигона
 */
export function getPolygonBounds(polygon: Polygon): { x: number; y: number; width: number; height: number } {
  const box = polygon.box
  return {
    x: box.xmin,
    y: box.ymin,
    width: box.xmax - box.xmin,
    height: box.ymax - box.ymin,
  }
}

/**
 * Union (объединение) - объединяет все формы в одну
 */
export function booleanUnion(elements: Element[]): { points: Point[]; bounds: { x: number; y: number; width: number; height: number } } | null {
  const polygons = elements.map(elementToPolygon).filter((p): p is Polygon => p !== null)

  if (polygons.length < 2) return null

  let result = polygons[0]
  for (let i = 1; i < polygons.length; i++) {
    result = unify(result, polygons[i])
  }

  const bounds = getPolygonBounds(result)
  const points = polygonToPoints(result).map((p) => ({
    x: p.x - bounds.x,
    y: p.y - bounds.y,
  }))

  return { points, bounds }
}

/**
 * Subtract (вычитание) - вычитает остальные формы из первой
 */
export function booleanSubtract(elements: Element[]): { points: Point[]; bounds: { x: number; y: number; width: number; height: number } } | null {
  const polygons = elements.map(elementToPolygon).filter((p): p is Polygon => p !== null)

  if (polygons.length < 2) return null

  let result = polygons[0]
  for (let i = 1; i < polygons.length; i++) {
    result = subtract(result, polygons[i])
  }

  const bounds = getPolygonBounds(result)
  const points = polygonToPoints(result).map((p) => ({
    x: p.x - bounds.x,
    y: p.y - bounds.y,
  }))

  return { points, bounds }
}

/**
 * Intersect (пересечение) - оставляет только область пересечения
 */
export function booleanIntersect(elements: Element[]): { points: Point[]; bounds: { x: number; y: number; width: number; height: number } } | null {
  const polygons = elements.map(elementToPolygon).filter((p): p is Polygon => p !== null)

  if (polygons.length < 2) return null

  let result = polygons[0]
  for (let i = 1; i < polygons.length; i++) {
    result = intersect(result, polygons[i])
  }

  if (result.faces.size === 0) return null // Нет пересечения

  const bounds = getPolygonBounds(result)
  const points = polygonToPoints(result).map((p) => ({
    x: p.x - bounds.x,
    y: p.y - bounds.y,
  }))

  return { points, bounds }
}

/**
 * Exclude (исключение) - XOR, всё кроме пересечения
 */
export function booleanExclude(elements: Element[]): { points: Point[]; bounds: { x: number; y: number; width: number; height: number } } | null {
  const polygons = elements.map(elementToPolygon).filter((p): p is Polygon => p !== null)

  if (polygons.length < 2) return null

  // XOR = (A ∪ B) - (A ∩ B)
  let union = polygons[0]
  let intersection = polygons[0]

  for (let i = 1; i < polygons.length; i++) {
    union = unify(union, polygons[i])
    intersection = intersect(intersection, polygons[i])
  }

  const result = subtract(union, intersection)

  if (result.faces.size === 0) return null

  const bounds = getPolygonBounds(result)
  const points = polygonToPoints(result).map((p) => ({
    x: p.x - bounds.x,
    y: p.y - bounds.y,
  }))

  return { points, bounds }
}

export type BooleanOperation = 'union' | 'subtract' | 'intersect' | 'exclude'

export function performBooleanOperation(
  operation: BooleanOperation,
  elements: Element[]
): { points: Point[]; bounds: { x: number; y: number; width: number; height: number } } | null {
  switch (operation) {
    case 'union':
      return booleanUnion(elements)
    case 'subtract':
      return booleanSubtract(elements)
    case 'intersect':
      return booleanIntersect(elements)
    case 'exclude':
      return booleanExclude(elements)
    default:
      return null
  }
}
