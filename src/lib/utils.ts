import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { nanoid } from 'nanoid'
import type { Guide } from '@/stores/slices/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateId(): string {
  return nanoid(12)
}

export interface Point {
  x: number
  y: number
}

/**
 * Generate points for a regular polygon
 * @param width - Width of the bounding box
 * @param height - Height of the bounding box
 * @param sides - Number of sides (3-12)
 * @returns Array of points centered at (0, 0)
 */
export function generatePolygonPoints(width: number, height: number, sides: number): Point[] {
  const points: Point[] = []
  const centerX = width / 2
  const centerY = height / 2
  const radiusX = width / 2
  const radiusY = height / 2

  // Start from top (angle = -90 degrees)
  const startAngle = -Math.PI / 2

  for (let i = 0; i < sides; i++) {
    const angle = startAngle + (i * 2 * Math.PI) / sides
    const x = centerX + radiusX * Math.cos(angle)
    const y = centerY + radiusY * Math.sin(angle)
    points.push({ x, y })
  }

  return points
}

/**
 * Generate points for a star shape
 * @param width - Width of the bounding box
 * @param height - Height of the bounding box
 * @param numPoints - Number of star points/rays (3-12)
 * @param innerRadius - Inner radius ratio (0-1), default 0.5
 * @returns Array of points centered at (0, 0), alternating outer and inner points
 */
export function generateStarPoints(
  width: number,
  height: number,
  numPoints: number,
  innerRadius: number = 0.5
): Point[] {
  const points: Point[] = []
  const centerX = width / 2
  const centerY = height / 2
  const outerRadiusX = width / 2
  const outerRadiusY = height / 2
  const innerRadiusX = outerRadiusX * innerRadius
  const innerRadiusY = outerRadiusY * innerRadius

  // Start from top (angle = -90 degrees)
  const startAngle = -Math.PI / 2

  for (let i = 0; i < numPoints * 2; i++) {
    const angle = startAngle + (i * Math.PI) / numPoints
    const isOuter = i % 2 === 0
    const radiusX = isOuter ? outerRadiusX : innerRadiusX
    const radiusY = isOuter ? outerRadiusY : innerRadiusY

    const x = centerX + radiusX * Math.cos(angle)
    const y = centerY + radiusY * Math.sin(angle)
    points.push({ x, y })
  }

  return points
}

/**
 * Snap a value to the nearest grid increment
 * @param value - Value to snap
 * @param gridSize - Grid size (default 10)
 * @returns Snapped value
 */
export function snapToGrid(value: number, gridSize: number = 10): number {
  return Math.round(value / gridSize) * gridSize
}

/**
 * Find nearest guide for snapping
 * @param value - Current position value (x or y)
 * @param guides - Array of guides to check
 * @param type - 'horizontal' or 'vertical'
 * @param threshold - Distance threshold for snapping (default 5px)
 * @returns Nearest guide position or null
 */
export function findNearestGuide(
  value: number,
  guides: Guide[],
  type: 'horizontal' | 'vertical',
  threshold: number = 5
): number | null {
  const relevantGuides = guides.filter((g) => g.type === type)

  if (relevantGuides.length === 0) return null

  let nearestGuide: Guide | null = null
  let minDistance = threshold

  for (const guide of relevantGuides) {
    const distance = Math.abs(guide.position - value)
    if (distance < minDistance) {
      minDistance = distance
      nearestGuide = guide
    }
  }

  return nearestGuide ? nearestGuide.position : null
}

/**
 * Snap element edges to nearest guides
 * @param element - Element with x, y, width, height
 * @param guides - Array of guides
 * @param threshold - Distance threshold (default 5px)
 * @returns Snapped position and guide info for visual indicator
 */
export function snapToGuides(
  element: { x: number; y: number; width: number; height: number },
  guides: Guide[],
  threshold: number = 5
): {
  x: number
  y: number
  snappedX: boolean
  snappedY: boolean
  snappedGuide: { type: 'horizontal' | 'vertical'; position: number } | null
} {
  let snappedX = false
  let snappedY = false
  let newX = element.x
  let newY = element.y
  let snappedGuide: { type: 'horizontal' | 'vertical'; position: number } | null = null

  // Check vertical guides (for X position)
  // Try left edge, center, right edge
  const leftSnap = findNearestGuide(element.x, guides, 'vertical', threshold)
  const centerXSnap = findNearestGuide(
    element.x + element.width / 2,
    guides,
    'vertical',
    threshold
  )
  const rightSnap = findNearestGuide(
    element.x + element.width,
    guides,
    'vertical',
    threshold
  )

  // Priority: left > center > right
  if (leftSnap !== null) {
    newX = leftSnap
    snappedX = true
    snappedGuide = { type: 'vertical', position: leftSnap }
  } else if (centerXSnap !== null) {
    newX = centerXSnap - element.width / 2
    snappedX = true
    snappedGuide = { type: 'vertical', position: centerXSnap }
  } else if (rightSnap !== null) {
    newX = rightSnap - element.width
    snappedX = true
    snappedGuide = { type: 'vertical', position: rightSnap }
  }

  // Check horizontal guides (for Y position)
  // Try top edge, center, bottom edge
  const topSnap = findNearestGuide(element.y, guides, 'horizontal', threshold)
  const centerYSnap = findNearestGuide(
    element.y + element.height / 2,
    guides,
    'horizontal',
    threshold
  )
  const bottomSnap = findNearestGuide(
    element.y + element.height,
    guides,
    'horizontal',
    threshold
  )

  // Priority: top > center > bottom
  if (topSnap !== null) {
    newY = topSnap
    snappedY = true
    // If already snapped to vertical, keep it; otherwise set horizontal
    if (!snappedGuide) {
      snappedGuide = { type: 'horizontal', position: topSnap }
    }
  } else if (centerYSnap !== null) {
    newY = centerYSnap - element.height / 2
    snappedY = true
    if (!snappedGuide) {
      snappedGuide = { type: 'horizontal', position: centerYSnap }
    }
  } else if (bottomSnap !== null) {
    newY = bottomSnap - element.height
    snappedY = true
    if (!snappedGuide) {
      snappedGuide = { type: 'horizontal', position: bottomSnap }
    }
  }

  return { x: newX, y: newY, snappedX, snappedY, snappedGuide }
}
