import type { SliceCreator, CanvasState, CanvasActions } from './types'
import { generateId } from '@/lib/utils'

export const initialCanvasState: CanvasState = {
  currentTool: 'select',
  isDrawing: false,
  drawStartPoint: null,
  zoom: 1,
  panX: 0,
  panY: 0,
  canvasWidth: 1920,
  canvasHeight: 1080,
  backgroundColor: '#FFFFFF',
  showGrid: true,
  gridSize: 10,
  snapToGrid: false,  // Disabled by default
  snapToGuides: false,  // Disabled by default
  snapLine: null,  // No snap indicator initially
  showRulers: true,  // Show rulers by default
  guides: [],  // No guides initially
  hoveredElementId: null,  // No hovered element initially
  altPressed: false,  // Alt key not pressed initially
  uiVisible: true,  // Show UI panels by default
  clipboard: [],  // Empty clipboard initially
  toastMessage: null,  // No toast message initially
}

export const createCanvasSlice: SliceCreator<CanvasActions> = (set, _get) => ({
  setTool: (tool) => {
    set((state) => {
      state.currentTool = tool
      state.isDrawing = false
      state.drawStartPoint = null
    })
  },

  startDrawing: (point) => {
    set((state) => {
      state.isDrawing = true
      state.drawStartPoint = point
    })
  },

  finishDrawing: () => {
    set((state) => {
      state.isDrawing = false
      state.drawStartPoint = null
      state.currentTool = 'select'
    })
  },

  cancelDrawing: () => {
    set((state) => {
      state.isDrawing = false
      state.drawStartPoint = null
    })
  },

  setZoom: (zoom) => {
    set((state) => {
      state.zoom = Math.min(Math.max(zoom, 0.1), 10)
    })
  },

  zoomIn: () => {
    set((state) => {
      state.zoom = Math.min(state.zoom * 1.2, 10)
    })
  },

  zoomOut: () => {
    set((state) => {
      state.zoom = Math.max(state.zoom / 1.2, 0.1)
    })
  },

  resetView: () => {
    set((state) => {
      state.zoom = 1
      state.panX = 0
      state.panY = 0
    })
  },

  zoomToFit: () => {
    const { elements, canvasWidth, canvasHeight } = _get()
    const allElements = Object.values(elements)

    if (allElements.length === 0) return

    // Calculate bounds of all elements
    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity

    allElements.forEach((el) => {
      minX = Math.min(minX, el.x)
      minY = Math.min(minY, el.y)
      maxX = Math.max(maxX, el.x + el.width)
      maxY = Math.max(maxY, el.y + el.height)
    })

    const boundsWidth = maxX - minX
    const boundsHeight = maxY - minY
    const boundsCenterX = minX + boundsWidth / 2
    const boundsCenterY = minY + boundsHeight / 2

    // Calculate zoom to fit with 10% padding
    const padding = 0.9
    const zoomX = (canvasWidth / boundsWidth) * padding
    const zoomY = (canvasHeight / boundsHeight) * padding
    const newZoom = Math.min(Math.max(Math.min(zoomX, zoomY), 0.1), 10)

    // Center the bounds in viewport
    const viewportCenterX = canvasWidth / 2
    const viewportCenterY = canvasHeight / 2
    const newPanX = viewportCenterX - boundsCenterX * newZoom
    const newPanY = viewportCenterY - boundsCenterY * newZoom

    set((state) => {
      state.zoom = newZoom
      state.panX = newPanX
      state.panY = newPanY
    })
  },

  zoomToSelection: () => {
    const { elements, selectedIds, canvasWidth, canvasHeight } = _get()

    if (selectedIds.length === 0) return

    const selectedElements = selectedIds.map((id) => elements[id]).filter(Boolean)

    // Calculate bounds of selected elements
    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity

    selectedElements.forEach((el) => {
      minX = Math.min(minX, el.x)
      minY = Math.min(minY, el.y)
      maxX = Math.max(maxX, el.x + el.width)
      maxY = Math.max(maxY, el.y + el.height)
    })

    const boundsWidth = maxX - minX
    const boundsHeight = maxY - minY
    const boundsCenterX = minX + boundsWidth / 2
    const boundsCenterY = minY + boundsHeight / 2

    // Calculate zoom to fit with 20% padding
    const padding = 0.8
    const zoomX = (canvasWidth / boundsWidth) * padding
    const zoomY = (canvasHeight / boundsHeight) * padding
    const newZoom = Math.min(Math.max(Math.min(zoomX, zoomY), 0.1), 10)

    // Center the bounds in viewport
    const viewportCenterX = canvasWidth / 2
    const viewportCenterY = canvasHeight / 2
    const newPanX = viewportCenterX - boundsCenterX * newZoom
    const newPanY = viewportCenterY - boundsCenterY * newZoom

    set((state) => {
      state.zoom = newZoom
      state.panX = newPanX
      state.panY = newPanY
    })
  },

  navigateToNextFrame: () => {
    const { elements, rootElementIds, selectedIds, select } = _get()

    // Get all frames at root level, sorted by order
    const frames = rootElementIds
      .map((id) => elements[id])
      .filter((el) => el && el.type === 'frame')
      .sort((a, b) => a.order - b.order)

    if (frames.length === 0) return

    // Find current selected frame
    const currentFrame = selectedIds.length === 1 ? elements[selectedIds[0]] : null
    const currentIndex = currentFrame && currentFrame.type === 'frame'
      ? frames.findIndex((f) => f.id === currentFrame.id)
      : -1

    // Navigate to next frame (or first if none selected)
    const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % frames.length
    const nextFrame = frames[nextIndex]

    if (nextFrame) {
      select(nextFrame.id)
      _get().zoomToSelection()
    }
  },

  navigateToPreviousFrame: () => {
    const { elements, rootElementIds, selectedIds, select } = _get()

    // Get all frames at root level, sorted by order
    const frames = rootElementIds
      .map((id) => elements[id])
      .filter((el) => el && el.type === 'frame')
      .sort((a, b) => a.order - b.order)

    if (frames.length === 0) return

    // Find current selected frame
    const currentFrame = selectedIds.length === 1 ? elements[selectedIds[0]] : null
    const currentIndex = currentFrame && currentFrame.type === 'frame'
      ? frames.findIndex((f) => f.id === currentFrame.id)
      : -1

    // Navigate to previous frame (or last if none selected)
    const prevIndex = currentIndex === -1
      ? frames.length - 1
      : (currentIndex - 1 + frames.length) % frames.length
    const prevFrame = frames[prevIndex]

    if (prevFrame) {
      select(prevFrame.id)
      _get().zoomToSelection()
    }
  },

  setPan: (x, y) => {
    set((state) => {
      state.panX = x
      state.panY = y
    })
  },

  panBy: (dx, dy) => {
    set((state) => {
      state.panX += dx
      state.panY += dy
    })
  },

  setCanvasSize: (width, height) => {
    set((state) => {
      state.canvasWidth = width
      state.canvasHeight = height
    })
  },

  setBackgroundColor: (color) => {
    set((state) => {
      state.backgroundColor = color
    })
  },

  toggleGrid: () => {
    set((state) => {
      state.showGrid = !state.showGrid
    })
  },

  toggleSnapToGrid: () => {
    set((state) => {
      state.snapToGrid = !state.snapToGrid
    })
  },

  toggleSnapToGuides: () => {
    set((state) => {
      state.snapToGuides = !state.snapToGuides
    })
  },

  setSnapLine: (type, position) => {
    set((state) => {
      state.snapLine = { type, position }
    })
  },

  clearSnapLine: () => {
    set((state) => {
      state.snapLine = null
    })
  },

  setHoveredElement: (elementId) => {
    set((state) => {
      state.hoveredElementId = elementId
    })
  },

  setAltPressed: (pressed) => {
    set((state) => {
      state.altPressed = pressed
    })
  },

  toggleRulers: () => {
    set((state) => {
      state.showRulers = !state.showRulers
    })
  },

  addGuide: (type, position) => {
    const id = generateId()
    set((state) => {
      state.guides.push({ id, type, position })
    })
    return id
  },

  removeGuide: (id) => {
    set((state) => {
      state.guides = state.guides.filter((guide) => guide.id !== id)
    })
  },

  updateGuide: (id, position) => {
    set((state) => {
      const guide = state.guides.find((g) => g.id === id)
      if (guide) {
        guide.position = position
      }
    })
  },

  clearGuides: () => {
    set((state) => {
      state.guides = []
    })
  },

  toggleUI: () => {
    set((state) => {
      state.uiVisible = !state.uiVisible
    })
  },

  copyElements: () => {
    const { elements, selectedIds } = _get()
    if (selectedIds.length === 0) return

    // Copy selected elements to clipboard
    const copiedElements = selectedIds.map((id) => elements[id]).filter(Boolean)
    set((state) => {
      state.clipboard = copiedElements
    })
  },

  pasteElements: () => {
    const { clipboard } = _get()
    if (clipboard.length === 0) return

    const { addElement, select, selectMultiple } = _get()
    const newIds: string[] = []

    // Paste elements with offset
    clipboard.forEach((element) => {
      const { id: _id, createdAt: _ca, updatedAt: _ua, order: _o, ...rest } = element
      const newId = addElement({
        ...rest,
        name: `${element.name} copy`,
        x: element.x + 20,
        y: element.y + 20,
      } as any)
      newIds.push(newId)
    })

    // Select newly pasted elements
    if (newIds.length === 1) {
      select(newIds[0])
    } else if (newIds.length > 1) {
      selectMultiple(newIds)
    }
  },

  showToast: (message) => {
    set((state) => {
      state.toastMessage = message
    })
  },

  clearToast: () => {
    set((state) => {
      state.toastMessage = null
    })
  },
})
