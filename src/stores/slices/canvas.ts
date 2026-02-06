import type { SliceCreator, CanvasState, CanvasActions } from './types'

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
  uiVisible: true,  // Show UI panels by default
  clipboard: [],  // Empty clipboard initially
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
})
