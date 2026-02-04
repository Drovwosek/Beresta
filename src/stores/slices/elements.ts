import type { SliceCreator, ElementsState, ElementsActions, Element } from './types'
import { generateId } from '@/lib/utils'

export const initialElementsState: ElementsState = {
  elements: {},
  rootElementIds: [],
}

export const createElementsSlice: SliceCreator<ElementsActions> = (set, get) => ({
  addElement: (elementData) => {
    const id = generateId()
    const now = Date.now()
    const state = get()

    // Determine order
    const siblings = elementData.parentId
      ? Object.values(state.elements).filter((el) => el.parentId === elementData.parentId)
      : state.rootElementIds.map((rid) => state.elements[rid])
    const order = siblings.length

    const element = {
      ...elementData,
      id,
      order,
      createdAt: now,
      updatedAt: now,
    } as Element

    set((state) => {
      state.elements[id] = element
      if (element.parentId === null) {
        state.rootElementIds.push(id)
      }
    })

    get().pushHistory()
    return id
  },

  updateElement: (id, updates) => {
    set((state) => {
      if (state.elements[id]) {
        Object.assign(state.elements[id], {
          ...updates,
          updatedAt: Date.now(),
        })
      }
    })
    get().pushHistory()
  },

  deleteElement: (id) => {
    set((state) => {
      const element = state.elements[id]
      if (!element) return

      // Recursively delete children
      const deleteRecursive = (elementId: string) => {
        const children = Object.values(state.elements).filter(
          (el) => el.parentId === elementId
        )
        children.forEach((child) => deleteRecursive(child.id))
        delete state.elements[elementId]
      }

      deleteRecursive(id)

      // Remove from rootElementIds
      if (element.parentId === null) {
        state.rootElementIds = state.rootElementIds.filter((eid) => eid !== id)
      }

      // Remove from selection
      state.selectedIds = state.selectedIds.filter((sid) => sid !== id)
    })
    get().pushHistory()
  },

  deleteSelectedElements: () => {
    const { selectedIds, deleteElement } = get()
    selectedIds.forEach((id) => deleteElement(id))
  },

  duplicateElement: (id) => {
    const element = get().elements[id]
    if (!element) return null

    const { id: _id, createdAt: _ca, updatedAt: _ua, order: _o, ...rest } = element
    const newId = get().addElement({
      ...rest,
      name: `${element.name} copy`,
      x: element.x + 20,
      y: element.y + 20,
    } as Omit<Element, 'id' | 'createdAt' | 'updatedAt' | 'order'>)

    return newId
  },

  getElementById: (id) => get().elements[id],

  getSelectedElements: () => {
    const { elements, selectedIds } = get()
    return selectedIds.map((id) => elements[id]).filter(Boolean)
  },

  getChildrenOf: (parentId) => {
    return Object.values(get().elements)
      .filter((el) => el.parentId === parentId)
      .sort((a, b) => a.order - b.order)
  },
})
