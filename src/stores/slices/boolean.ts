import type { SliceCreator, BooleanActions, PathElement, BooleanOperation } from './types'
import { generateId } from '@/lib/utils'
import { performBooleanOperation } from '@/lib/booleanOperations'

export const createBooleanSlice: SliceCreator<BooleanActions> = (set, get) => ({
  booleanUnion: () => {
    get()._performBooleanOp('union')
  },

  booleanSubtract: () => {
    get()._performBooleanOp('subtract')
  },

  booleanIntersect: () => {
    get()._performBooleanOp('intersect')
  },

  booleanExclude: () => {
    get()._performBooleanOp('exclude')
  },

  _performBooleanOp: (operation: BooleanOperation) => {
    const { selectedIds, elements } = get()
    if (selectedIds.length < 2) return

    // Get selected elements sorted by order
    const selectedElements = selectedIds
      .map((id) => elements[id])
      .filter(Boolean)
      .sort((a, b) => a.order - b.order)

    // Perform boolean operation
    const result = performBooleanOperation(operation, selectedElements)
    if (!result) return

    // Get first element's fills and strokes as defaults
    const firstElement = selectedElements[0]

    set((state) => {
      // Save to history
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      // Create new path element from result
      const newId = generateId()
      const newPath: PathElement = {
        id: newId,
        type: 'path',
        name: `Boolean ${operation.charAt(0).toUpperCase() + operation.slice(1)}`,
        x: result.bounds.x,
        y: result.bounds.y,
        width: result.bounds.width,
        height: result.bounds.height,
        rotation: 0,
      scaleX: 1,
      scaleY: 1,
        lockAspectRatio: false,
        parentId: null,
        order: Math.max(...selectedElements.map((e) => e.order)) + 1,
        visible: true,
        locked: false,
        opacity: firstElement.opacity,
        blendMode: firstElement.blendMode,
        fills: [...firstElement.fills],
        strokes: [...firstElement.strokes],
        effects: [...firstElement.effects],
        createdAt: Date.now(),
        updatedAt: Date.now(),
        points: result.points,
        closed: true,
        controlPoints: {},
      }

      state.elements[newId] = newPath
      state.rootElementIds.push(newId)

      // Delete original elements
      selectedIds.forEach((id) => {
        delete state.elements[id]
        state.rootElementIds = state.rootElementIds.filter((rid) => rid !== id)
      })

      // Select new element
      state.selectedIds = [newId]
    })
  },

  flattenSelection: () => {
    const { selectedIds, elements } = get()
    if (selectedIds.length === 0) return

    // Get selected elements that can be flattened
    const selectedElements = selectedIds
      .map((id) => elements[id])
      .filter(Boolean)
      .filter((el) =>
        ['path', 'polygon', 'star', 'rectangle', 'ellipse', 'arc'].includes(el.type)
      )

    if (selectedElements.length === 0) return

    // If only one element, convert it to path
    if (selectedElements.length === 1) {
      const element = selectedElements[0]
      if (element.type === 'path') return // Already a path

      // Convert single shape to path using boolean operation helper
      const result = performBooleanOperation('union', [element])
      if (!result) return

      set((state) => {
        state.past.push({
          elements: JSON.parse(JSON.stringify(state.elements)),
          rootElementIds: [...state.rootElementIds],
        })
        state.future = []

        const newId = generateId()
        const newPath: PathElement = {
          id: newId,
          type: 'path',
          name: `${element.name} (Flattened)`,
          x: result.bounds.x,
          y: result.bounds.y,
          width: result.bounds.width,
          height: result.bounds.height,
          rotation: 0,
      scaleX: 1,
      scaleY: 1,
          lockAspectRatio: false,
          parentId: element.parentId,
          order: element.order,
          visible: element.visible,
          locked: element.locked,
          opacity: element.opacity,
          blendMode: element.blendMode,
          fills: [...element.fills],
          strokes: [...element.strokes],
          effects: [...element.effects],
          createdAt: Date.now(),
          updatedAt: Date.now(),
          points: result.points,
          closed: true,
          controlPoints: {},
        }

        state.elements[newId] = newPath
        const rootIndex = state.rootElementIds.indexOf(element.id)
        if (rootIndex !== -1) {
          state.rootElementIds.splice(rootIndex, 1, newId)
        } else {
          state.rootElementIds.push(newId)
        }

        delete state.elements[element.id]
        state.selectedIds = [newId]
      })
      return
    }

    // Multiple elements - use union operation to merge them
    get().booleanUnion()
  },
})
