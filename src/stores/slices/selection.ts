import type { SliceCreator, SelectionState, SelectionActions } from './types'

export const initialSelectionState: SelectionState = {
  selectedIds: [],
  hoveredId: null,
}

export const createSelectionSlice: SliceCreator<SelectionActions> = (set, get) => ({
  select: (id) => {
    set((state) => {
      state.selectedIds = [id]
    })
  },

  selectMultiple: (ids) => {
    set((state) => {
      state.selectedIds = ids
    })
  },

  addToSelection: (id) => {
    set((state) => {
      if (!state.selectedIds.includes(id)) {
        state.selectedIds.push(id)
      }
    })
  },

  toggleSelection: (id) => {
    const isSelected = get().selectedIds.includes(id)
    if (isSelected) {
      set((state) => {
        state.selectedIds = state.selectedIds.filter((sid) => sid !== id)
      })
    } else {
      get().addToSelection(id)
    }
  },

  clearSelection: () => {
    set((state) => {
      state.selectedIds = []
    })
  },

  selectAll: () => {
    set((state) => {
      state.selectedIds = Object.keys(state.elements)
    })
  },

  setHovered: (id) => {
    set((state) => {
      state.hoveredId = id
    })
  },
})
