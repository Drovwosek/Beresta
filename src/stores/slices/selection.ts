import type { SliceCreator, SelectionState, SelectionActions } from './types'
import { findSimilarElements } from '@/lib/smartSelection'
import type { SelectionMode } from '@/lib/smartSelection'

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

  selectSimilar: (id, mode: SelectionMode = 'full', addToSelection = false) => {
    const state = get()
    const targetElement = state.elements[id]

    if (!targetElement) return

    // Find all similar elements
    const similarIds = findSimilarElements(targetElement, state.elements, mode)

    // Include the target element itself
    const allIds = [id, ...similarIds]

    set((state) => {
      if (addToSelection) {
        // Add to current selection (Shift+Ctrl+Click)
        const newIds = [...state.selectedIds]
        allIds.forEach((newId) => {
          if (!newIds.includes(newId)) {
            newIds.push(newId)
          }
        })
        state.selectedIds = newIds
      } else {
        // Replace selection (Ctrl+Click)
        state.selectedIds = allIds
      }
    })

    // Show toast notification
    const { showToast } = get()
    const count = similarIds.length
    if (count === 0) {
      showToast('Похожие элементы не найдены')
    } else if (count === 1) {
      showToast('1 похожий элемент выделен')
    } else if (count < 5) {
      showToast(`${count} похожих элемента выделено`)
    } else {
      showToast(`${count} похожих элементов выделено`)
    }
  },
})
