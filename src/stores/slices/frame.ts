import type { SliceCreator, FrameActions } from './types'

export const createFrameSlice: SliceCreator<FrameActions> = (set, get) => ({
  moveToFrame: (elementId, frameId) => {
    const { elements } = get()
    const element = elements[elementId]
    if (!element) return

    // Can't move to itself
    if (elementId === frameId) return

    // Check if target is a frame (or null to move to root)
    if (frameId !== null) {
      const frame = elements[frameId]
      if (!frame || frame.type !== 'frame') return
    }

    // Get current parent info for coordinate conversion
    const oldParentId = element.parentId
    const oldParent = oldParentId ? elements[oldParentId] : null

    // Calculate absolute position of element
    let absX = element.x
    let absY = element.y
    if (oldParent) {
      absX += oldParent.x
      absY += oldParent.y
    }

    // Calculate new relative position
    let newX = absX
    let newY = absY
    if (frameId !== null) {
      const newParent = elements[frameId]
      newX = absX - newParent.x
      newY = absY - newParent.y
    }

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      const el = state.elements[elementId]

      // Remove from old parent's rootElementIds if was root
      if (el.parentId === null) {
        state.rootElementIds = state.rootElementIds.filter((id) => id !== elementId)
      }

      // Update element
      el.parentId = frameId
      el.x = newX
      el.y = newY

      // Determine new order
      const siblings = frameId
        ? Object.values(state.elements).filter((e) => e.parentId === frameId)
        : state.rootElementIds.map((id) => state.elements[id])
      el.order = siblings.length

      // Add to rootElementIds if moving to root
      if (frameId === null) {
        state.rootElementIds.push(elementId)
      }
    })
  },

  findFrameAtPoint: (x, y, excludeId) => {
    const { elements, rootElementIds } = get()

    // Find frames that contain the point, sorted by order (top to bottom)
    const frames = rootElementIds
      .map((id) => elements[id])
      .filter((el) => el.type === 'frame' && el.id !== excludeId)
      .sort((a, b) => b.order - a.order) // Higher order = on top

    for (const frame of frames) {
      if (
        x >= frame.x &&
        x <= frame.x + frame.width &&
        y >= frame.y &&
        y <= frame.y + frame.height
      ) {
        return frame.id
      }
    }
    return null
  },
})
