import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { nanoid } from 'nanoid'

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
