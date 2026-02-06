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

  bringForward: (id) => {
    const { elements } = get()
    const element = elements[id]
    if (!element) return

    // Get siblings (elements with same parent)
    const siblings = Object.values(elements)
      .filter((el) => el.parentId === element.parentId)
      .sort((a, b) => a.order - b.order)

    const currentIndex = siblings.findIndex((el) => el.id === id)
    if (currentIndex === -1 || currentIndex === siblings.length - 1) return

    // Swap order with next element
    const nextElement = siblings[currentIndex + 1]
    set((state) => {
      const temp = state.elements[id].order
      state.elements[id].order = state.elements[nextElement.id].order
      state.elements[nextElement.id].order = temp
    })
    get().pushHistory()
  },

  sendBackward: (id) => {
    const { elements } = get()
    const element = elements[id]
    if (!element) return

    // Get siblings (elements with same parent)
    const siblings = Object.values(elements)
      .filter((el) => el.parentId === element.parentId)
      .sort((a, b) => a.order - b.order)

    const currentIndex = siblings.findIndex((el) => el.id === id)
    if (currentIndex === -1 || currentIndex === 0) return

    // Swap order with previous element
    const prevElement = siblings[currentIndex - 1]
    set((state) => {
      const temp = state.elements[id].order
      state.elements[id].order = state.elements[prevElement.id].order
      state.elements[prevElement.id].order = temp
    })
    get().pushHistory()
  },

  bringToFront: (id) => {
    const { elements } = get()
    const element = elements[id]
    if (!element) return

    // Get siblings (elements with same parent)
    const siblings = Object.values(elements)
      .filter((el) => el.parentId === element.parentId)
      .sort((a, b) => a.order - b.order)

    const currentIndex = siblings.findIndex((el) => el.id === id)
    if (currentIndex === -1 || currentIndex === siblings.length - 1) return

    // Move to end
    set((state) => {
      const maxOrder = Math.max(...siblings.map((el) => el.order))
      state.elements[id].order = maxOrder + 1
    })
    get().pushHistory()
  },

  sendToBack: (id) => {
    const { elements } = get()
    const element = elements[id]
    if (!element) return

    // Get siblings (elements with same parent)
    const siblings = Object.values(elements)
      .filter((el) => el.parentId === element.parentId)
      .sort((a, b) => a.order - b.order)

    const currentIndex = siblings.findIndex((el) => el.id === id)
    if (currentIndex === -1 || currentIndex === 0) return

    // Move to beginning
    set((state) => {
      const minOrder = Math.min(...siblings.map((el) => el.order))
      state.elements[id].order = minOrder - 1
    })
    get().pushHistory()
  },
})
