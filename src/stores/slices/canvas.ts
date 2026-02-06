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
})
