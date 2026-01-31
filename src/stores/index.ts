import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import type { Element, Point } from '@/features/elements/types'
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

  // Pen Tool
  activePathId: string | null
  pathPreviewPoint: Point | null
  selectedAnchorIndex: number | null
  isDraggingHandle: boolean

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

  // Pen Tool
  startPath: (point: Point) => string
  addPointToPath: (point: Point, dragPoint?: Point) => void
  finishPath: () => void
  closePath: () => void
  cancelPath: () => void
  setPathPreviewPoint: (point: Point | null) => void

  // Path Editing
  selectAnchorPoint: (index: number | null) => void
  moveAnchorPoint: (pathId: string, anchorIndex: number, newPosition: Point) => void
  addAnchorPoint: (pathId: string, segmentIndex: number, position: Point) => void
  deleteAnchorPoint: (pathId: string, anchorIndex: number) => void
  convertAnchorPoint: (pathId: string, anchorIndex: number, type: 'corner' | 'smooth') => void
  updateControlPoint: (
    pathId: string,
    anchorIndex: number,
    handle: 'cp1' | 'cp2',
    position: Point
  ) => void

  // Bend Tool
  bendSegment: (pathId: string, segmentIndex: number, bendPoint: Point) => void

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
  activePathId: null,
  pathPreviewPoint: null,
  selectedAnchorIndex: null,
  isDraggingHandle: false,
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

      // Pen Tool
      startPath: (point: Point) => {
        const newId = get().addElement({
          type: 'path',
          name: `Path ${get().rootElementIds.length + 1}`,
          x: point.x,
          y: point.y,
          width: 0,
          height: 0,
          rotation: 0,
          parentId: null,
          visible: true,
          locked: false,
          opacity: 1,
          blendMode: 'normal',
          fills: [],
          strokes: [
            {
              color: '#000000',
              width: 2,
              opacity: 1,
              align: 'center',
              cap: 'round',
              join: 'round',
            },
          ],
          effects: [],
          points: [{ x: 0, y: 0 }],
          closed: false,
          controlPoints: {},
        } as any)

        set((state) => {
          state.activePathId = newId
          state.isDraggingHandle = false
        })

        return newId
      },

      addPointToPath: (point: Point, dragPoint?: Point) => {
        const { activePathId, elements } = get()
        if (!activePathId) return

        const pathElement = elements[activePathId]
        if (!pathElement || pathElement.type !== 'path') return

        // Convert to local coordinates
        const localPoint = {
          x: point.x - pathElement.x,
          y: point.y - pathElement.y,
        }

        set((state) => {
          const path = state.elements[activePathId]
          if (path.type !== 'path') return

          const anchorIndex = path.points.length

          // Add anchor point
          path.points.push(localPoint)

          // If drag point provided, create symmetric handles
          if (dragPoint) {
            const localDragPoint = {
              x: dragPoint.x - pathElement.x,
              y: dragPoint.y - pathElement.y,
            }

            const dx = localDragPoint.x - localPoint.x
            const dy = localDragPoint.y - localPoint.y

            path.controlPoints[anchorIndex] = {
              cp1: { x: localPoint.x - dx, y: localPoint.y - dy },
              cp2: { x: localDragPoint.x, y: localDragPoint.y },
              type: 'smooth',
            }

            // Update previous point's cp2
            if (anchorIndex > 0) {
              if (!path.controlPoints[anchorIndex - 1]) {
                path.controlPoints[anchorIndex - 1] = { type: 'corner' }
              }
              path.controlPoints[anchorIndex - 1].cp2 = {
                x: localPoint.x - dx,
                y: localPoint.y - dy,
              }
            }
          } else {
            // Straight line - no control points
            path.controlPoints[anchorIndex] = { type: 'corner' }
          }

          path.updatedAt = Date.now()
        })

        get().pushHistory()
      },

      finishPath: () => {
        const { activePathId } = get()
        if (!activePathId) return

        set((state) => {
          state.activePathId = null
          state.pathPreviewPoint = null
          state.selectedAnchorIndex = null
          state.isDraggingHandle = false
        })

        // Switch to select tool
        get().setTool('select')
      },

      closePath: () => {
        const { activePathId } = get()
        if (!activePathId) return

        set((state) => {
          const path = state.elements[activePathId]
          if (path && path.type === 'path') {
            path.closed = true
            path.updatedAt = Date.now()
          }
          state.activePathId = null
          state.pathPreviewPoint = null
          state.selectedAnchorIndex = null
          state.isDraggingHandle = false
        })

        get().pushHistory()
        get().setTool('select')
      },

      cancelPath: () => {
        const { activePathId } = get()
        if (!activePathId) return

        get().deleteElement(activePathId)

        set((state) => {
          state.activePathId = null
          state.pathPreviewPoint = null
          state.selectedAnchorIndex = null
          state.isDraggingHandle = false
        })
      },

      setPathPreviewPoint: (point: Point | null) => {
        set((state) => {
          state.pathPreviewPoint = point
        })
      },

      // Path Editing
      selectAnchorPoint: (index: number | null) => {
        set((state) => {
          state.selectedAnchorIndex = index
        })
      },

      moveAnchorPoint: (pathId: string, anchorIndex: number, newPosition: Point) => {
        const pathElement = get().elements[pathId]
        if (!pathElement || pathElement.type !== 'path') return

        // Convert to local coordinates
        const localPos = {
          x: newPosition.x - pathElement.x,
          y: newPosition.y - pathElement.y,
        }

        set((state) => {
          const path = state.elements[pathId]
          if (path.type !== 'path') return

          const oldPos = path.points[anchorIndex]
          const dx = localPos.x - oldPos.x
          const dy = localPos.y - oldPos.y

          // Update anchor point
          path.points[anchorIndex] = localPos

          // Move control points with anchor
          const cp = path.controlPoints[anchorIndex]
          if (cp) {
            if (cp.cp1) {
              cp.cp1 = { x: cp.cp1.x + dx, y: cp.cp1.y + dy }
            }
            if (cp.cp2) {
              cp.cp2 = { x: cp.cp2.x + dx, y: cp.cp2.y + dy }
            }
          }

          path.updatedAt = Date.now()
        })

        get().pushHistory()
      },

      addAnchorPoint: (pathId: string, segmentIndex: number, position: Point) => {
        const pathElement = get().elements[pathId]
        if (!pathElement || pathElement.type !== 'path') return

        const localPos = {
          x: position.x - pathElement.x,
          y: position.y - pathElement.y,
        }

        set((state) => {
          const path = state.elements[pathId]
          if (path.type !== 'path') return

          // Insert new point after segmentIndex
          path.points.splice(segmentIndex + 1, 0, localPos)

          // Rebuild controlPoints with shifted indices
          const newControlPoints: typeof path.controlPoints = {}
          Object.keys(path.controlPoints).forEach((key) => {
            const idx = parseInt(key)
            if (idx <= segmentIndex) {
              newControlPoints[idx] = path.controlPoints[idx]
            } else {
              newControlPoints[idx + 1] = path.controlPoints[idx]
            }
          })

          // Add control point for new anchor
          newControlPoints[segmentIndex + 1] = { type: 'corner' }

          path.controlPoints = newControlPoints
          path.updatedAt = Date.now()
        })

        get().pushHistory()
      },

      deleteAnchorPoint: (pathId: string, anchorIndex: number) => {
        const pathElement = get().elements[pathId]
        if (!pathElement || pathElement.type !== 'path') return
        if (pathElement.points.length <= 2) {
          // Cannot delete - path needs at least 2 points
          return
        }

        set((state) => {
          const path = state.elements[pathId]
          if (path.type !== 'path') return

          // Remove point
          path.points.splice(anchorIndex, 1)

          // Rebuild controlPoints with shifted indices
          const newControlPoints: typeof path.controlPoints = {}
          Object.keys(path.controlPoints).forEach((key) => {
            const idx = parseInt(key)
            if (idx < anchorIndex) {
              newControlPoints[idx] = path.controlPoints[idx]
            } else if (idx > anchorIndex) {
              newControlPoints[idx - 1] = path.controlPoints[idx]
            }
            // Skip idx === anchorIndex
          })

          path.controlPoints = newControlPoints
          path.updatedAt = Date.now()
          state.selectedAnchorIndex = null
        })

        get().pushHistory()
      },

      convertAnchorPoint: (pathId: string, anchorIndex: number, type: 'corner' | 'smooth') => {
        const pathElement = get().elements[pathId]
        if (!pathElement || pathElement.type !== 'path') return

        set((state) => {
          const path = state.elements[pathId]
          if (path.type !== 'path') return

          const cp = path.controlPoints[anchorIndex]
          if (!cp) {
            path.controlPoints[anchorIndex] = { type }
            return
          }

          if (type === 'smooth' && cp.cp1) {
            // Mirror cp2 from cp1
            const anchor = path.points[anchorIndex]
            const dx = anchor.x - cp.cp1.x
            const dy = anchor.y - cp.cp1.y
            cp.cp2 = { x: anchor.x + dx, y: anchor.y + dy }
            cp.type = 'smooth'
          } else {
            cp.type = type
          }

          path.updatedAt = Date.now()
        })

        get().pushHistory()
      },

      updateControlPoint: (
        pathId: string,
        anchorIndex: number,
        handle: 'cp1' | 'cp2',
        position: Point
      ) => {
        const pathElement = get().elements[pathId]
        if (!pathElement || pathElement.type !== 'path') return

        const localPos = {
          x: position.x - pathElement.x,
          y: position.y - pathElement.y,
        }

        set((state) => {
          const path = state.elements[pathId]
          if (path.type !== 'path') return

          if (!path.controlPoints[anchorIndex]) {
            path.controlPoints[anchorIndex] = { type: 'corner' }
          }

          const cp = path.controlPoints[anchorIndex]
          cp[handle] = localPos

          // If smooth point, mirror the other handle
          if (cp.type === 'smooth') {
            const anchor = path.points[anchorIndex]
            const dx = anchor.x - localPos.x
            const dy = anchor.y - localPos.y

            const otherHandle = handle === 'cp1' ? 'cp2' : 'cp1'
            cp[otherHandle] = { x: anchor.x + dx, y: anchor.y + dy }
          }

          path.updatedAt = Date.now()
        })

        get().pushHistory()
      },

      // Bend Tool
      bendSegment: (pathId: string, segmentIndex: number, bendPoint: Point) => {
        const pathElement = get().elements[pathId]
        if (!pathElement || pathElement.type !== 'path') return

        const localBendPoint = {
          x: bendPoint.x - pathElement.x,
          y: bendPoint.y - pathElement.y,
        }

        set((state) => {
          const path = state.elements[pathId]
          if (path.type !== 'path') return

          const p0 = path.points[segmentIndex]
          const p1 = path.points[segmentIndex + 1]

          // Import calculateBendControlPoints inline to avoid circular dependency
          const dx = p1.x - p0.x
          const dy = p1.y - p0.y
          const segmentLength = Math.sqrt(dx * dx + dy * dy)

          const nx = dx / segmentLength
          const ny = dy / segmentLength
          const px = -ny
          const py = nx

          const toBend = { x: localBendPoint.x - p0.x, y: localBendPoint.y - p0.y }
          const dotProduct = toBend.x * nx + toBend.y * ny
          const projection = { x: p0.x + nx * dotProduct, y: p0.y + ny * dotProduct }

          const dist = Math.sqrt(
            Math.pow(localBendPoint.x - projection.x, 2) +
              Math.pow(localBendPoint.y - projection.y, 2)
          )

          const cross = dx * (localBendPoint.y - p0.y) - dy * (localBendPoint.x - p0.x)
          const sign = cross >= 0 ? 1 : -1

          const t1 = 0.33
          const t2 = 0.67

          const cp1 = {
            x: p0.x + nx * segmentLength * t1 + px * dist * sign,
            y: p0.y + ny * segmentLength * t1 + py * dist * sign,
          }

          const cp2 = {
            x: p0.x + nx * segmentLength * t2 + px * dist * sign,
            y: p0.y + ny * segmentLength * t2 + py * dist * sign,
          }

          // Update control points
          if (!path.controlPoints[segmentIndex]) {
            path.controlPoints[segmentIndex] = { type: 'smooth' }
          }
          path.controlPoints[segmentIndex].cp2 = cp2
          path.controlPoints[segmentIndex].type = 'smooth'

          if (!path.controlPoints[segmentIndex + 1]) {
            path.controlPoints[segmentIndex + 1] = { type: 'smooth' }
          }
          path.controlPoints[segmentIndex + 1].cp1 = cp1
          path.controlPoints[segmentIndex + 1].type = 'smooth'

          path.updatedAt = Date.now()
        })

        get().pushHistory()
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
