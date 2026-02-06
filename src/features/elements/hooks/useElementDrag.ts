import { useCallback } from 'react'
import { useEditorStore } from '@/stores'
import { snapToGrid as snapValue, snapToGuides as snapToGuidesUtil } from '@/lib/utils'

interface UseElementDragOptions {
  // For elements positioned by center (like Ellipse), provide offset
  centerOffset?: { x: number; y: number }
}

export function useElementDrag(elementId: string, options: UseElementDragOptions = {}) {
  const updateElement = useEditorStore((s) => s.updateElement)
  const findFrameAtPoint = useEditorStore((s) => s.findFrameAtPoint)
  const moveToFrame = useEditorStore((s) => s.moveToFrame)
  const elements = useEditorStore((s) => s.elements)
  const snapToGrid = useEditorStore((s) => s.snapToGrid)
  const snapToGuides = useEditorStore((s) => s.snapToGuides)
  const gridSize = useEditorStore((s) => s.gridSize)
  const guides = useEditorStore((s) => s.guides)
  const setSnapLine = useEditorStore((s) => s.setSnapLine)

  // Extract primitive values to avoid dependency issues
  const offsetX = options.centerOffset?.x ?? 0
  const offsetY = options.centerOffset?.y ?? 0
  const hasOffset = !!options.centerOffset

  const handleDragEnd = useCallback(
    (e: any) => {
      const element = elements[elementId]
      if (!element) return

      let newX = e.target.x()
      let newY = e.target.y()

      // Apply offset for center-positioned elements (like Ellipse)
      if (hasOffset) {
        newX -= offsetX
        newY -= offsetY
      }

      // Snap to guides (priority over grid)
      if (snapToGuides && guides.length > 0) {
        const snapped = snapToGuidesUtil(
          { x: newX, y: newY, width: element.width, height: element.height },
          guides,
          5 // threshold in canvas pixels
        )
        newX = snapped.x
        newY = snapped.y

        // Show snap indicator if snapped
        if (snapped.snappedGuide) {
          setSnapLine(snapped.snappedGuide.type, snapped.snappedGuide.position)
        }
      }
      // Snap to grid if enabled (and not snapped to guides)
      else if (snapToGrid) {
        newX = snapValue(newX, gridSize)
        newY = snapValue(newY, gridSize)
      }

      // Calculate absolute position for frame detection
      let absX = newX
      let absY = newY

      // If element has a parent, calculate absolute position
      if (element.parentId) {
        const parent = elements[element.parentId]
        if (parent) {
          absX += parent.x
          absY += parent.y
        }
      }

      // Find frame at the center of the element
      const centerX = absX + element.width / 2
      const centerY = absY + element.height / 2

      // Exclude the element itself and its current parent from detection
      const frameId = findFrameAtPoint(centerX, centerY, elementId)

      // Always update position first
      updateElement(elementId, {
        x: newX,
        y: newY,
      })

      // If dropped on a different frame (or removed from frame), move it
      if (frameId !== element.parentId) {
        moveToFrame(elementId, frameId)
      }
    },
    [elementId, elements, findFrameAtPoint, moveToFrame, updateElement, hasOffset, offsetX, offsetY, snapToGrid, snapToGuides, gridSize, guides, setSnapLine]
  )

  return { handleDragEnd }
}
