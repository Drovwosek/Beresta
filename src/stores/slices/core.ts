import type { SliceCreator, CoreState, CoreActions } from './types'

export const initialCoreState: CoreState = {
  documentName: 'Untitled',
  past: [],
  future: [],
}

export const createCoreSlice: SliceCreator<CoreActions> = (set, get) => ({
  setDocumentName: (name) => {
    set((state) => {
      state.documentName = name
    })
  },

  pushHistory: () => {
    set((state) => {
      const snapshot = {
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      }

      state.past.push(snapshot)
      if (state.past.length > 50) {
        state.past.shift()
      }
      state.future = []
    })
  },

  undo: () => {
    const { past } = get()
    if (past.length === 0) return

    set((state) => {
      const current = {
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      }

      const previous = state.past.pop()!
      state.future.push(current)

      state.elements = previous.elements
      state.rootElementIds = previous.rootElementIds
      state.selectedIds = state.selectedIds.filter((id) => previous.elements[id])
    })
  },

  redo: () => {
    const { future } = get()
    if (future.length === 0) return

    set((state) => {
      const current = {
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      }

      const next = state.future.pop()!
      state.past.push(current)

      state.elements = next.elements
      state.rootElementIds = next.rootElementIds
      state.selectedIds = state.selectedIds.filter((id) => next.elements[id])
    })
  },

  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,

  screenToCanvas: (screenX, screenY) => {
    const { zoom, panX, panY } = get()
    return {
      x: (screenX - panX) / zoom,
      y: (screenY - panY) / zoom,
    }
  },
})
