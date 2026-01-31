import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import type { Element } from '@/features/elements/types'
import type { ToolType } from '@/features/tools/types'
import { generateId } from '@/lib/utils'

// ============================================
// STORE STATE TYPE
// ============================================

interface EditorState {
  // Document
  documentName: string

  // Elements
  elements: Record<string, Element>
  rootElementIds: string[]

  // Selection
  selectedIds: string[]
  hoveredId: string | null

  // Tools
  currentTool: ToolType
  isDrawing: boolean
  drawStartPoint: { x: number; y: number } | null

  // Canvas
  zoom: number
  panX: number
  panY: number
  canvasWidth: number
  canvasHeight: number
  backgroundColor: string
  showGrid: boolean
  gridSize: number

  // History
  past: Array<{ elements: Record<string, Element>; rootElementIds: string[] }>
  future: Array<{ elements: Record<string, Element>; rootElementIds: string[] }>
}

interface EditorActions {
  // Document
  setDocumentName: (name: string) => void

  // Elements
  addElement: (element: Omit<Element, 'id' | 'createdAt' | 'updatedAt' | 'order'>) => string
  updateElement: (id: string, updates: Partial<Element>) => void
  deleteElement: (id: string) => void
  deleteSelectedElements: () => void
  duplicateElement: (id: string) => string | null

  // Selection
  select: (id: string) => void
  selectMultiple: (ids: string[]) => void
  addToSelection: (id: string) => void
  toggleSelection: (id: string) => void
  clearSelection: () => void
  selectAll: () => void
  setHovered: (id: string | null) => void

  // Tools
  setTool: (tool: ToolType) => void
  startDrawing: (point: { x: number; y: number }) => void
  finishDrawing: () => void
  cancelDrawing: () => void

  // Canvas
  setZoom: (zoom: number) => void
  zoomIn: () => void
  zoomOut: () => void
  resetView: () => void
  setPan: (x: number, y: number) => void
  panBy: (dx: number, dy: number) => void
  setCanvasSize: (width: number, height: number) => void
  setBackgroundColor: (color: string) => void
  toggleGrid: () => void

  // Coordinates
  screenToCanvas: (screenX: number, screenY: number) => { x: number; y: number }

  // History
  pushHistory: () => void
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean

  // Alignment
  alignLeft: () => void
  alignRight: () => void
  alignCenter: () => void
  alignTop: () => void
  alignBottom: () => void
  alignMiddle: () => void

  // Distribution
  distributeHorizontal: () => void
  distributeVertical: () => void

  // Grouping
  groupSelected: () => void
  ungroupSelected: () => void

  // Helpers
  getElementById: (id: string) => Element | undefined
  getSelectedElements: () => Element[]
  getChildrenOf: (parentId: string | null) => Element[]
}

export type EditorStore = EditorState & EditorActions

// ============================================
// INITIAL STATE
// ============================================

const initialState: EditorState = {
  documentName: 'Untitled',
  elements: {},
  rootElementIds: [],
  selectedIds: [],
  hoveredId: null,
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
  past: [],
  future: [],
}

// ============================================
// STORE
// ============================================

export const useEditorStore = create<EditorStore>()(
  subscribeWithSelector(
    immer((set, get) => ({
      ...initialState,

      // Document
      setDocumentName: (name) => {
        set((state) => {
          state.documentName = name
        })
      },

      // Elements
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

      // Selection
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

      // Tools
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

      // Canvas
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

      // Coordinates
      screenToCanvas: (screenX, screenY) => {
        const { zoom, panX, panY } = get()
        return {
          x: (screenX - panX) / zoom,
          y: (screenY - panY) / zoom,
        }
      },

      // History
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

      // Alignment
      alignLeft: () => {
        const { selectedIds, elements } = get()
        if (selectedIds.length < 2) return

        // Find minimum X
        const minX = Math.min(...selectedIds.map((id) => elements[id].x))

        // Update all selected elements
        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          selectedIds.forEach((id) => {
            if (state.elements[id]) {
              state.elements[id].x = minX
            }
          })
        })
      },

      alignRight: () => {
        const { selectedIds, elements } = get()
        if (selectedIds.length < 2) return

        // Find maximum right edge (x + width)
        const maxRight = Math.max(...selectedIds.map((id) => elements[id].x + elements[id].width))

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          selectedIds.forEach((id) => {
            if (state.elements[id]) {
              state.elements[id].x = maxRight - state.elements[id].width
            }
          })
        })
      },

      alignCenter: () => {
        const { selectedIds, elements } = get()
        if (selectedIds.length < 2) return

        // Find center of all elements (average of centers)
        const centers = selectedIds.map((id) => elements[id].x + elements[id].width / 2)
        const avgCenter = centers.reduce((a, b) => a + b, 0) / centers.length

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          selectedIds.forEach((id) => {
            if (state.elements[id]) {
              state.elements[id].x = avgCenter - state.elements[id].width / 2
            }
          })
        })
      },

      alignTop: () => {
        const { selectedIds, elements } = get()
        if (selectedIds.length < 2) return

        // Find minimum Y
        const minY = Math.min(...selectedIds.map((id) => elements[id].y))

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          selectedIds.forEach((id) => {
            if (state.elements[id]) {
              state.elements[id].y = minY
            }
          })
        })
      },

      alignBottom: () => {
        const { selectedIds, elements } = get()
        if (selectedIds.length < 2) return

        // Find maximum bottom edge (y + height)
        const maxBottom = Math.max(...selectedIds.map((id) => elements[id].y + elements[id].height))

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          selectedIds.forEach((id) => {
            if (state.elements[id]) {
              state.elements[id].y = maxBottom - state.elements[id].height
            }
          })
        })
      },

      alignMiddle: () => {
        const { selectedIds, elements } = get()
        if (selectedIds.length < 2) return

        // Find center of all elements (average of centers)
        const centers = selectedIds.map((id) => elements[id].y + elements[id].height / 2)
        const avgCenter = centers.reduce((a, b) => a + b, 0) / centers.length

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          selectedIds.forEach((id) => {
            if (state.elements[id]) {
              state.elements[id].y = avgCenter - state.elements[id].height / 2
            }
          })
        })
      },

      // Distribution
      distributeHorizontal: () => {
        const { selectedIds, elements } = get()
        if (selectedIds.length < 3) return

        // Sort elements by X position (left edge)
        const sorted = [...selectedIds].sort((a, b) => elements[a].x - elements[b].x)

        // Get leftmost and rightmost positions
        const leftmost = elements[sorted[0]].x
        const rightmost = elements[sorted[sorted.length - 1]].x + elements[sorted[sorted.length - 1]].width

        // Calculate total width of all elements
        const totalWidth = sorted.reduce((sum, id) => sum + elements[id].width, 0)

        // Calculate equal spacing
        const availableSpace = rightmost - leftmost - totalWidth
        const spacing = availableSpace / (sorted.length - 1)

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          // Position elements with equal spacing
          let currentX = leftmost
          sorted.forEach((id, index) => {
            if (index === 0 || index === sorted.length - 1) {
              // Keep first and last elements in place
              currentX += state.elements[id].width + spacing
            } else {
              state.elements[id].x = currentX
              currentX += state.elements[id].width + spacing
            }
          })
        })
      },

      distributeVertical: () => {
        const { selectedIds, elements } = get()
        if (selectedIds.length < 3) return

        // Sort elements by Y position (top edge)
        const sorted = [...selectedIds].sort((a, b) => elements[a].y - elements[b].y)

        // Get topmost and bottommost positions
        const topmost = elements[sorted[0]].y
        const bottommost = elements[sorted[sorted.length - 1]].y + elements[sorted[sorted.length - 1]].height

        // Calculate total height of all elements
        const totalHeight = sorted.reduce((sum, id) => sum + elements[id].height, 0)

        // Calculate equal spacing
        const availableSpace = bottommost - topmost - totalHeight
        const spacing = availableSpace / (sorted.length - 1)

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          // Position elements with equal spacing
          let currentY = topmost
          sorted.forEach((id, index) => {
            if (index === 0 || index === sorted.length - 1) {
              // Keep first and last elements in place
              currentY += state.elements[id].height + spacing
            } else {
              state.elements[id].y = currentY
              currentY += state.elements[id].height + spacing
            }
          })
        })
      },

      // Grouping
      groupSelected: () => {
        const { selectedIds, elements } = get()
        if (selectedIds.length < 2) return

        // Calculate bounds of selected elements
        const bounds = selectedIds.reduce(
          (acc, id) => {
            const el = elements[id]
            return {
              minX: Math.min(acc.minX, el.x),
              minY: Math.min(acc.minY, el.y),
              maxX: Math.max(acc.maxX, el.x + el.width),
              maxY: Math.max(acc.maxY, el.y + el.height),
            }
          },
          { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }
        )

        const groupWidth = bounds.maxX - bounds.minX
        const groupHeight = bounds.maxY - bounds.minY

        // Create group element
        const groupId = generateId()
        const now = Date.now()

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          // Determine group order (use max order of selected elements)
          const maxOrder = Math.max(...selectedIds.map((id) => state.elements[id].order))

          // Create group
          state.elements[groupId] = {
            id: groupId,
            type: 'group',
            name: 'Group',
            x: bounds.minX,
            y: bounds.minY,
            width: groupWidth,
            height: groupHeight,
            rotation: 0,
            parentId: null,
            order: maxOrder,
            visible: true,
            locked: false,
            opacity: 1,
            blendMode: 'normal',
            fills: [],
            strokes: [],
            effects: [],
            createdAt: now,
            updatedAt: now,
          }

          // Update children
          selectedIds.forEach((id) => {
            const el = state.elements[id]
            // Convert to relative coordinates
            el.x = el.x - bounds.minX
            el.y = el.y - bounds.minY
            el.parentId = groupId
            // Remove from rootElementIds if it was there
            state.rootElementIds = state.rootElementIds.filter((rid) => rid !== id)
          })

          // Add group to root
          state.rootElementIds.push(groupId)

          // Select the group
          state.selectedIds = [groupId]
        })
      },

      ungroupSelected: () => {
        const { selectedIds, elements } = get()
        if (selectedIds.length !== 1) return

        const groupId = selectedIds[0]
        const group = elements[groupId]
        if (!group || group.type !== 'group') return

        // Get all children
        const children = Object.values(elements).filter((el) => el.parentId === groupId)

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          // Move children out of group (convert to absolute coordinates)
          children.forEach((child) => {
            const el = state.elements[child.id]
            el.x = el.x + group.x
            el.y = el.y + group.y
            el.parentId = null
            state.rootElementIds.push(el.id)
          })

          // Delete group
          delete state.elements[groupId]
          state.rootElementIds = state.rootElementIds.filter((rid) => rid !== groupId)

          // Select ungrouped children
          state.selectedIds = children.map((c) => c.id)
        })
      },

      // Helpers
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
    }))
  )
)

// ============================================
// SELECTORS
// ============================================

export const useElements = () => useEditorStore((state) => state.elements)
export const useSelectedIds = () => useEditorStore((state) => state.selectedIds)
export const useCurrentTool = () => useEditorStore((state) => state.currentTool)
export const useZoom = () => useEditorStore((state) => state.zoom)
