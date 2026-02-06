import type { Element } from '@/features/elements/types'

export interface NearestElement {
  element: Element
  distance: number
}

export interface NearestElements {
  top: NearestElement | null
  right: NearestElement | null
  bottom: NearestElement | null
  left: NearestElement | null
}

/**
 * Find nearest elements in all 4 directions from target element
 * @param targetElement - The element to measure from
 * @param allElements - All elements to consider
 * @returns Nearest elements in each direction
 */
export function findNearestElements(
  targetElement: Element,
  allElements: Record<string, Element>
): NearestElements {
  const result: NearestElements = {
    top: null,
    right: null,
    bottom: null,
    left: null,
  }

  // Target element bounds
  const targetLeft = targetElement.x
  const targetRight = targetElement.x + targetElement.width
  const targetTop = targetElement.y
  const targetBottom = targetElement.y + targetElement.height
  const targetCenterX = targetElement.x + targetElement.width / 2
  const targetCenterY = targetElement.y + targetElement.height / 2

  Object.values(allElements).forEach((element) => {
    // Skip target element itself
    if (element.id === targetElement.id) return

    // Skip elements that are children of target or target is child of them
    if (element.parentId === targetElement.id || targetElement.parentId === element.id) return

    // Element bounds
    const elemLeft = element.x
    const elemRight = element.x + element.width
    const elemTop = element.y
    const elemBottom = element.y + element.height
    const elemCenterX = element.x + element.width / 2
    const elemCenterY = element.y + element.height / 2

    // Check if element is above target
    if (elemBottom <= targetTop) {
      // Calculate distance (vertical gap between elements)
      const distance = targetTop - elemBottom

      // Check if this is the nearest element above
      if (!result.top || distance < result.top.distance) {
        // Only consider if elements are roughly aligned horizontally
        const horizontalOverlap =
          Math.max(0, Math.min(targetRight, elemRight) - Math.max(targetLeft, elemLeft))
        const horizontalDistance = Math.abs(targetCenterX - elemCenterX)

        // Accept if there's overlap or elements are close horizontally
        if (horizontalOverlap > 0 || horizontalDistance < (targetElement.width + element.width) / 2) {
          result.top = { element, distance }
        }
      }
    }

    // Check if element is below target
    if (elemTop >= targetBottom) {
      const distance = elemTop - targetBottom

      if (!result.bottom || distance < result.bottom.distance) {
        const horizontalOverlap =
          Math.max(0, Math.min(targetRight, elemRight) - Math.max(targetLeft, elemLeft))
        const horizontalDistance = Math.abs(targetCenterX - elemCenterX)

        if (horizontalOverlap > 0 || horizontalDistance < (targetElement.width + element.width) / 2) {
          result.bottom = { element, distance }
        }
      }
    }

    // Check if element is to the left of target
    if (elemRight <= targetLeft) {
      const distance = targetLeft - elemRight

      if (!result.left || distance < result.left.distance) {
        const verticalOverlap =
          Math.max(0, Math.min(targetBottom, elemBottom) - Math.max(targetTop, elemTop))
        const verticalDistance = Math.abs(targetCenterY - elemCenterY)

        if (verticalOverlap > 0 || verticalDistance < (targetElement.height + element.height) / 2) {
          result.left = { element, distance }
        }
      }
    }

    // Check if element is to the right of target
    if (elemLeft >= targetRight) {
      const distance = elemLeft - targetRight

      if (!result.right || distance < result.right.distance) {
        const verticalOverlap =
          Math.max(0, Math.min(targetBottom, elemBottom) - Math.max(targetTop, elemTop))
        const verticalDistance = Math.abs(targetCenterY - elemCenterY)

        if (verticalOverlap > 0 || verticalDistance < (targetElement.height + element.height) / 2) {
          result.right = { element, distance }
        }
      }
    }
  })

  return result
}
