import type { SliceCreator, MasksActions, Element } from './types'
import { generateId } from '@/lib/utils'
import { parseSVG } from '@/lib/svgImporter'

export const createMasksSlice: SliceCreator<MasksActions> = (set, get) => ({
  useAsMask: () => {
    const { selectedIds, elements } = get()
    if (selectedIds.length < 2) return

    // Sort by order: the topmost element becomes the mask
    const sortedElements = selectedIds
      .map((id) => elements[id])
      .filter(Boolean)
      .sort((a, b) => b.order - a.order)

    const maskElement = sortedElements[0]
    const maskedElements = sortedElements.slice(1)

    set((state) => {
      // Save to history
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      // Mark mask element
      state.elements[maskElement.id].isMask = true
      state.elements[maskElement.id].visible = false // Hide mask by default
      state.elements[maskElement.id].maskVisible = true

      // Apply mask to other selected elements
      maskedElements.forEach((el) => {
        state.elements[el.id].maskId = maskElement.id
      })
    })
  },

  removeMask: (elementId: string) => {
    const element = get().elements[elementId]
    if (!element || !element.maskId) return

    const maskId = element.maskId

    set((state) => {
      // Save to history
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      // Remove maskId from element
      delete state.elements[elementId].maskId

      // Check if mask is still used by any other element
      const stillUsed = Object.values(state.elements).some(
        (el) => el.id !== elementId && el.maskId === maskId
      )

      if (!stillUsed) {
        // Remove isMask flag and make visible
        const mask = state.elements[maskId]
        if (mask) {
          mask.isMask = false
          mask.visible = true
          delete mask.maskVisible
        }
      }
    })
  },

  toggleMaskVisibility: (elementId: string) => {
    const element = get().elements[elementId]
    if (!element || !element.maskId) return

    const maskId = element.maskId
    const mask = get().elements[maskId]
    if (!mask) return

    set((state) => {
      const maskEl = state.elements[maskId]
      if (maskEl) {
        maskEl.maskVisible = !maskEl.maskVisible
      }
    })
  },

  importSVG: (svgContent: string, position: { x: number; y: number }) => {
    const parsedElements = parseSVG(svgContent)
    if (parsedElements.length === 0) return

    set((state) => {
      // Save to history
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      const newIds: string[] = []
      const maxOrder = Math.max(0, ...Object.values(state.elements).map((e) => e.order))

      parsedElements.forEach((partialElement, index) => {
        const newId = generateId()
        newIds.push(newId)

        const newElement: Element = {
          id: newId,
          type: partialElement.type as any,
          name: partialElement.name || `SVG Element ${index + 1}`,
          x: (partialElement.x || 0) + position.x,
          y: (partialElement.y || 0) + position.y,
          width: partialElement.width || 0,
          height: partialElement.height || 0,
          rotation: partialElement.rotation || 0,
          parentId: null,
          order: maxOrder + index + 1,
          visible: true,
          locked: false,
          opacity: 1,
          blendMode: 'normal',
          fills: partialElement.fills || [],
          strokes: partialElement.strokes || [],
          effects: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
          ...partialElement,
        } as Element

        state.elements[newId] = newElement
        state.rootElementIds.push(newId)
      })

      // Select imported elements
      state.selectedIds = newIds
    })
  },
})
