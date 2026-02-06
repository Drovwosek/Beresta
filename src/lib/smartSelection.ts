import type { Element, Fill, Stroke } from '@/features/elements/types'

export type SelectionMode = 'full' | 'color-only'

/**
 * Compare two fills for equality
 */
export function compareFills(fill1: Fill | undefined, fill2: Fill | undefined): boolean {
  // Both empty
  if (!fill1 && !fill2) return true

  // One empty, one not
  if (!fill1 || !fill2) return false

  // Different types
  if (fill1.type !== fill2.type) return false

  // Solid fills
  if (fill1.type === 'solid' && fill2.type === 'solid') {
    return fill1.color === fill2.color && Math.abs((fill1.opacity ?? 1) - (fill2.opacity ?? 1)) < 0.01
  }

  // Linear gradients
  if (fill1.type === 'linear-gradient' && fill2.type === 'linear-gradient') {
    // Compare stops (simplified)
    if (fill1.stops.length !== fill2.stops.length) return false
    return fill1.stops.every(
      (stop, i) => stop.color === fill2.stops[i].color && Math.abs(stop.offset - fill2.stops[i].offset) < 0.01
    )
  }

  // Radial gradients
  if (fill1.type === 'radial-gradient' && fill2.type === 'radial-gradient') {
    // Compare stops (simplified)
    if (fill1.stops.length !== fill2.stops.length) return false
    return fill1.stops.every(
      (stop, i) => stop.color === fill2.stops[i].color && Math.abs(stop.offset - fill2.stops[i].offset) < 0.01
    )
  }

  // Image fills (compare by src)
  if (fill1.type === 'image' && fill2.type === 'image') {
    return fill1.src === fill2.src
  }

  return false
}

/**
 * Compare two strokes for equality
 */
export function compareStrokes(stroke1: Stroke | undefined, stroke2: Stroke | undefined): boolean {
  // Both empty
  if (!stroke1 && !stroke2) return true

  // One empty, one not
  if (!stroke1 || !stroke2) return false

  // Compare color and width
  return stroke1.color === stroke2.color && Math.abs(stroke1.width - stroke2.width) < 0.01
}

/**
 * Check if two elements have similar size (±10% tolerance)
 */
export function hasSimilarSize(elem1: Element, elem2: Element): boolean {
  const widthTolerance = elem1.width * 0.1
  const heightTolerance = elem1.height * 0.1

  const widthMatch = Math.abs(elem1.width - elem2.width) <= widthTolerance
  const heightMatch = Math.abs(elem1.height - elem2.height) <= heightTolerance

  return widthMatch && heightMatch
}

/**
 * Find all elements similar to the target element
 * @param targetElement - The element to compare against
 * @param allElements - All elements in the canvas
 * @param mode - Selection mode ('full' or 'color-only')
 * @returns Array of similar element IDs
 */
export function findSimilarElements(
  targetElement: Element,
  allElements: Record<string, Element>,
  mode: SelectionMode = 'full'
): string[] {
  const similarIds: string[] = []

  Object.values(allElements).forEach((element) => {
    // Skip target itself
    if (element.id === targetElement.id) return

    // Skip locked elements
    if (element.locked) return

    // Skip invisible elements
    if (!element.visible) return

    if (mode === 'full') {
      // Full mode: check type, size, fills, and stroke

      // Check type
      if (element.type !== targetElement.type) return

      // Check size (±10% tolerance)
      if (!hasSimilarSize(targetElement, element)) return

      // Check fills (first fill only for simplicity)
      const targetFill = targetElement.fills?.[0]
      const elementFill = element.fills?.[0]
      if (!compareFills(targetFill, elementFill)) return

      // Check stroke (first stroke only for simplicity)
      const targetStroke = targetElement.strokes?.[0]
      const elementStroke = element.strokes?.[0]
      if (!compareStrokes(targetStroke, elementStroke)) return

      similarIds.push(element.id)
    } else if (mode === 'color-only') {
      // Color-only mode: check fills only

      const targetFill = targetElement.fills?.[0]
      const elementFill = element.fills?.[0]

      if (compareFills(targetFill, elementFill)) {
        similarIds.push(element.id)
      }
    }
  })

  return similarIds
}
