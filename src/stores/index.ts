import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import type {
  Element,
  Point,
  PathElement,
  ComponentElement,
  InstanceElement,
  ComponentSetElement,
  FrameElement,
  SavedTextStyle,
  SavedColorStyle,
  SavedEffectStyle,
  Fill,
  Effect,
  TextStyle,
  PrototypeConnection,
  Interaction,
  TriggerConfig,
  Action,
  PresentSettings,
  VariantProperty,
  ComponentProperty,
  VariantConfig,
  AutoLayoutSettings,
  ChildLayoutProps,
  LayoutConstraints,
  LayoutGrid,
  LayoutGridType,
} from '@/features/elements/types'
import { DEFAULT_VARIANT_GRID, DEFAULT_CORNER_RADIUS, DEFAULT_AUTO_LAYOUT_SETTINGS, DEFAULT_CONSTRAINTS, DEFAULT_UNIFORM_GRID, DEFAULT_COLUMN_GRID, DEFAULT_ROW_GRID } from '@/features/elements/types'
import type { ToolType } from '@/features/tools/types'
import { generateId } from '@/lib/utils'
import { performBooleanOperation, type BooleanOperation } from '@/lib/booleanOperations'
import { parseSVG } from '@/lib/svgImporter'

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

  // Components (main components registry)
  components: Record<string, ComponentElement>

  // Component Sets (variants containers)
  componentSets: Record<string, ComponentSetElement>

  // Styles
  textStyles: Record<string, SavedTextStyle>
  colorStyles: Record<string, SavedColorStyle>
  effectStyles: Record<string, SavedEffectStyle>

  // Prototype
  prototypeMode: boolean
  prototypeConnections: Record<string, PrototypeConnection>
  presentMode: boolean
  presentSettings: PresentSettings | null
  navigationHistory: string[]  // Frame IDs for back navigation
  currentOverlayId: string | null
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

  // Frame parenting
  moveToFrame: (elementId: string, frameId: string | null) => void
  findFrameAtPoint: (x: number, y: number, excludeId?: string) => string | null

  // Boolean Operations
  booleanUnion: () => void
  booleanSubtract: () => void
  booleanIntersect: () => void
  booleanExclude: () => void
  flattenSelection: () => void
  _performBooleanOp: (operation: BooleanOperation) => void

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

  // Masks
  useAsMask: () => void
  removeMask: (elementId: string) => void
  toggleMaskVisibility: (elementId: string) => void

  // Import/Export
  importSVG: (svgContent: string, position: { x: number; y: number }) => void

  // Components
  createComponent: () => string | null
  createInstance: (componentId: string, position?: { x: number; y: number }) => string | null
  detachInstance: (instanceId: string) => void
  resetInstance: (instanceId: string) => void
  updateInstanceOverride: (instanceId: string, elementId: string, updates: Partial<Element>) => void
  getComponentChildren: (componentId: string) => Element[]
  swapInstance: (instanceId: string, newComponentId: string) => void
  getAvailableComponents: () => ComponentElement[]

  // Variants (Component Sets)
  combineAsVariants: (componentIds: string[]) => string | null
  addVariantToSet: (componentSetId: string, componentId?: string) => string | null
  removeVariantFromSet: (componentSetId: string, variantId: string) => void
  addVariantProperty: (componentSetId: string, property: VariantProperty) => void
  updateVariantProperty: (componentSetId: string, propertyName: string, updates: Partial<VariantProperty>) => void
  removeVariantProperty: (componentSetId: string, propertyName: string) => void
  setVariantConfig: (componentId: string, config: VariantConfig) => void
  getComponentSetVariants: (componentSetId: string) => ComponentElement[]
  switchInstanceVariant: (instanceId: string, variantValues: Record<string, string>) => void
  getAvailableComponentSets: () => ComponentSetElement[]

  // Component Properties
  addComponentProperty: (componentId: string, property: ComponentProperty) => void
  updateComponentProperty: (componentId: string, propertyName: string, updates: Partial<ComponentProperty>) => void
  removeComponentProperty: (componentId: string, propertyName: string) => void
  setInstancePropertyValue: (instanceId: string, propertyName: string, value: string | boolean) => void

  // Auto Layout
  enableAutoLayout: (frameId: string) => void
  disableAutoLayout: (frameId: string) => void
  updateAutoLayoutSettings: (frameId: string, settings: Partial<AutoLayoutSettings>) => void
  setChildLayoutProps: (elementId: string, props: Partial<ChildLayoutProps>) => void
  toggleAbsolutePosition: (elementId: string) => void

  // Constraints
  updateConstraints: (elementId: string, constraints: Partial<LayoutConstraints>) => void
  applyConstraintsOnResize: (frameId: string, newWidth: number, newHeight: number) => void

  // Layout Grids
  addLayoutGrid: (frameId: string, gridType: LayoutGridType) => string | null
  updateLayoutGrid: (frameId: string, gridId: string, updates: Partial<LayoutGrid>) => void
  removeLayoutGrid: (frameId: string, gridId: string) => void
  toggleLayoutGridVisibility: (frameId: string, gridId: string) => void

  // Styles
  createTextStyle: (name: string, style: TextStyle) => string
  updateTextStyle: (id: string, updates: Partial<SavedTextStyle>) => void
  deleteTextStyle: (id: string) => void
  applyTextStyle: (elementId: string, styleId: string) => void

  createColorStyle: (name: string, fill: Fill) => string
  updateColorStyle: (id: string, updates: Partial<SavedColorStyle>) => void
  deleteColorStyle: (id: string) => void
  applyColorStyle: (elementId: string, styleId: string) => void

  createEffectStyle: (name: string, effects: Effect[]) => string
  updateEffectStyle: (id: string, updates: Partial<SavedEffectStyle>) => void
  deleteEffectStyle: (id: string) => void
  applyEffectStyle: (elementId: string, styleId: string) => void

  // Copy/Paste Styles
  copyStyles: (elementId: string) => void
  pasteStyles: (elementIds: string[]) => void

  // Prototype Mode
  togglePrototypeMode: () => void
  setPrototypeMode: (enabled: boolean) => void

  // Prototype Connections
  addPrototypeConnection: (sourceId: string) => string
  removePrototypeConnection: (connectionId: string) => void
  updatePrototypeConnection: (connectionId: string, updates: Partial<PrototypeConnection>) => void
  addInteraction: (connectionId: string, trigger: TriggerConfig, action: Action) => string
  removeInteraction: (connectionId: string, interactionId: string) => void
  updateInteraction: (connectionId: string, interactionId: string, updates: Partial<Interaction>) => void
  getConnectionsForElement: (elementId: string) => PrototypeConnection[]
  getAllConnections: () => PrototypeConnection[]
  getFrames: () => Element[]

  // Present Mode
  togglePresentMode: () => void
  startPresentation: (startingFrameId?: string) => void
  stopPresentation: () => void
  navigateToFrame: (frameId: string) => void
  navigateBack: () => void
  openOverlay: (overlayId: string) => void
  closeOverlay: () => void
  updatePresentSettings: (settings: Partial<PresentSettings>) => void

  // Helpers
  getElementById: (id: string) => Element | undefined
  getSelectedElements: () => Element[]
  getChildrenOf: (parentId: string | null) => Element[]
}

export type EditorStore = EditorState & EditorActions

// ============================================
// INITIAL STATE
// ============================================

// Clipboard for copy/paste styles
let styleClipboard: { fills: Fill[]; strokes: any[]; effects: Effect[] } | null = null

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
  components: {},
  componentSets: {},
  textStyles: {},
  colorStyles: {},
  effectStyles: {},
  // Prototype
  prototypeMode: false,
  prototypeConnections: {},
  presentMode: false,
  presentSettings: null,
  navigationHistory: [],
  currentOverlayId: null,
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

      // Frame parenting
      moveToFrame: (elementId, frameId) => {
        const { elements } = get()
        const element = elements[elementId]
        if (!element) return

        // Can't move to itself
        if (elementId === frameId) return

        // Check if target is a frame (or null to move to root)
        if (frameId !== null) {
          const frame = elements[frameId]
          if (!frame || frame.type !== 'frame') return
        }

        // Get current parent info for coordinate conversion
        const oldParentId = element.parentId
        const oldParent = oldParentId ? elements[oldParentId] : null

        // Calculate absolute position of element
        let absX = element.x
        let absY = element.y
        if (oldParent) {
          absX += oldParent.x
          absY += oldParent.y
        }

        // Calculate new relative position
        let newX = absX
        let newY = absY
        if (frameId !== null) {
          const newParent = elements[frameId]
          newX = absX - newParent.x
          newY = absY - newParent.y
        }

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          const el = state.elements[elementId]

          // Remove from old parent's rootElementIds if was root
          if (el.parentId === null) {
            state.rootElementIds = state.rootElementIds.filter((id) => id !== elementId)
          }

          // Update element
          el.parentId = frameId
          el.x = newX
          el.y = newY

          // Determine new order
          const siblings = frameId
            ? Object.values(state.elements).filter((e) => e.parentId === frameId)
            : state.rootElementIds.map((id) => state.elements[id])
          el.order = siblings.length

          // Add to rootElementIds if moving to root
          if (frameId === null) {
            state.rootElementIds.push(elementId)
          }
        })
      },

      findFrameAtPoint: (x, y, excludeId) => {
        const { elements, rootElementIds } = get()

        // Find frames that contain the point, sorted by order (top to bottom)
        const frames = rootElementIds
          .map((id) => elements[id])
          .filter((el) => el.type === 'frame' && el.id !== excludeId)
          .sort((a, b) => b.order - a.order) // Higher order = on top

        for (const frame of frames) {
          if (
            x >= frame.x &&
            x <= frame.x + frame.width &&
            y >= frame.y &&
            y <= frame.y + frame.height
          ) {
            return frame.id
          }
        }
        return null
      },

      // Boolean Operations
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

      // Masks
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

      // Import/Export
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

      // Components
      createComponent: () => {
        const { selectedIds, elements } = get()
        if (selectedIds.length === 0) return null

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

        const componentWidth = bounds.maxX - bounds.minX
        const componentHeight = bounds.maxY - bounds.minY
        const componentId = generateId()
        const now = Date.now()

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          const maxOrder = Math.max(...selectedIds.map((id) => state.elements[id].order))

          // Create component element
          const component: ComponentElement = {
            id: componentId,
            type: 'component',
            name: 'Component',
            x: bounds.minX,
            y: bounds.minY,
            width: componentWidth,
            height: componentHeight,
            rotation: 0,
            parentId: null,
            order: maxOrder,
            visible: true,
            locked: false,
            opacity: 1,
            blendMode: 'normal',
            fills: [{ type: 'solid', color: '#FFFFFF', opacity: 1 }],
            strokes: [],
            effects: [],
            createdAt: now,
            updatedAt: now,
            cornerRadius: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0, uniform: true },
            clipContent: true,
            properties: [],
          }

          state.elements[componentId] = component
          state.components[componentId] = component

          // Move selected elements into component
          selectedIds.forEach((id) => {
            const el = state.elements[id]
            el.x = el.x - bounds.minX
            el.y = el.y - bounds.minY
            el.parentId = componentId
            state.rootElementIds = state.rootElementIds.filter((rid) => rid !== id)
          })

          state.rootElementIds.push(componentId)
          state.selectedIds = [componentId]
        })

        return componentId
      },

      createInstance: (componentId: string, position?: { x: number; y: number }) => {
        const component = get().elements[componentId] as ComponentElement
        if (!component || component.type !== 'component') return null

        const instanceId = generateId()
        const now = Date.now()
        const pos = position || { x: component.x + component.width + 50, y: component.y }

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          const maxOrder = Math.max(0, ...Object.values(state.elements).map((e) => e.order))

          // Create instance element
          const instance: InstanceElement = {
            id: instanceId,
            type: 'instance',
            name: `${component.name} Instance`,
            x: pos.x,
            y: pos.y,
            width: component.width,
            height: component.height,
            rotation: 0,
            parentId: null,
            order: maxOrder + 1,
            visible: true,
            locked: false,
            opacity: 1,
            blendMode: 'normal',
            fills: [...component.fills],
            strokes: [...component.strokes],
            effects: [...component.effects],
            createdAt: now,
            updatedAt: now,
            componentId: componentId,
            overrides: {},
            cornerRadius: { ...component.cornerRadius },
            clipContent: component.clipContent,
            propertyOverrides: {},
          }

          state.elements[instanceId] = instance
          state.rootElementIds.push(instanceId)
          state.selectedIds = [instanceId]
        })

        return instanceId
      },

      detachInstance: (instanceId: string) => {
        const instance = get().elements[instanceId] as InstanceElement
        if (!instance || instance.type !== 'instance') return

        const component = get().elements[instance.componentId] as ComponentElement
        if (!component) return

        const componentChildren = get().getChildrenOf(instance.componentId)

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          // Convert instance to group
          const groupId = instanceId
          state.elements[groupId] = {
            ...instance,
            type: 'group',
            name: `${component.name} (Detached)`,
          } as any

          // Duplicate component children into the group
          componentChildren.forEach((child, index) => {
            const newChildId = generateId()
            const overrides = instance.overrides[child.id] || {}

            const newChild = {
              ...child,
              ...overrides,
              id: newChildId,
              parentId: groupId,
              x: child.x + (overrides.x !== undefined ? overrides.x - child.x : 0),
              y: child.y + (overrides.y !== undefined ? overrides.y - child.y : 0),
              order: index,
              createdAt: Date.now(),
              updatedAt: Date.now(),
            } as Element

            state.elements[newChildId] = newChild
          })
        })
      },

      resetInstance: (instanceId: string) => {
        const instance = get().elements[instanceId] as InstanceElement
        if (!instance || instance.type !== 'instance') return

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          // Clear all overrides
          const inst = state.elements[instanceId] as InstanceElement
          inst.overrides = {}
          inst.updatedAt = Date.now()
        })
      },

      updateInstanceOverride: (instanceId: string, elementId: string, updates: Partial<Element>) => {
        const instance = get().elements[instanceId] as InstanceElement
        if (!instance || instance.type !== 'instance') return

        set((state) => {
          const inst = state.elements[instanceId] as InstanceElement
          if (!inst.overrides[elementId]) {
            inst.overrides[elementId] = {}
          }
          Object.assign(inst.overrides[elementId], updates)
          inst.updatedAt = Date.now()
        })

        get().pushHistory()
      },

      getComponentChildren: (componentId: string) => {
        return Object.values(get().elements)
          .filter((el) => el.parentId === componentId)
          .sort((a, b) => a.order - b.order)
      },

      swapInstance: (instanceId: string, newComponentId: string) => {
        const instance = get().elements[instanceId] as InstanceElement
        if (!instance || instance.type !== 'instance') return

        const newComponent = get().elements[newComponentId] as ComponentElement
        if (!newComponent || newComponent.type !== 'component') return

        // Don't swap if it's the same component
        if (instance.componentId === newComponentId) return

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          const inst = state.elements[instanceId] as InstanceElement
          inst.componentId = newComponentId
          inst.name = `${newComponent.name} Instance`
          inst.width = newComponent.width
          inst.height = newComponent.height
          inst.fills = [...newComponent.fills]
          inst.strokes = [...newComponent.strokes]
          inst.effects = [...newComponent.effects]
          inst.cornerRadius = { ...newComponent.cornerRadius }
          inst.clipContent = newComponent.clipContent
          inst.overrides = {} // Clear overrides when swapping
          inst.updatedAt = Date.now()
        })
      },

      getAvailableComponents: () => {
        return Object.values(get().elements).filter(
          (el): el is ComponentElement => el.type === 'component'
        )
      },

      // Variants (Component Sets)
      combineAsVariants: (componentIds: string[]) => {
        if (componentIds.length < 2) return null

        const { elements } = get()
        const components = componentIds
          .map((id) => elements[id])
          .filter((el): el is ComponentElement => el?.type === 'component')

        if (components.length < 2) return null

        // Calculate bounds of all components
        const bounds = components.reduce(
          (acc, comp) => ({
            minX: Math.min(acc.minX, comp.x),
            minY: Math.min(acc.minY, comp.y),
            maxX: Math.max(acc.maxX, comp.x + comp.width),
            maxY: Math.max(acc.maxY, comp.y + comp.height),
          }),
          { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }
        )

        const componentSetId = generateId()
        const now = Date.now()

        // Create default variant property from component names
        const variantValues = components.map((c) => c.name)

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          const maxOrder = Math.max(...components.map((c) => c.order))

          // Create component set
          const componentSet: ComponentSetElement = {
            id: componentSetId,
            type: 'component-set',
            name: 'Component Set',
            x: bounds.minX,
            y: bounds.minY,
            width: bounds.maxX - bounds.minX,
            height: bounds.maxY - bounds.minY,
            rotation: 0,
            parentId: null,
            order: maxOrder,
            visible: true,
            locked: false,
            opacity: 1,
            blendMode: 'normal',
            fills: [],
            strokes: [{ color: '#9747FF', width: 2, opacity: 1, align: 'inside', cap: 'round', join: 'round', dash: [4, 4] }],
            effects: [],
            createdAt: now,
            updatedAt: now,
            cornerRadius: DEFAULT_CORNER_RADIUS,
            clipContent: false,
            variantProperties: [
              {
                type: 'variant',
                name: 'Variant',
                values: variantValues,
                defaultValue: variantValues[0],
              },
            ],
            variantIds: componentIds,
            defaultVariantId: componentIds[0],
            variantGrid: DEFAULT_VARIANT_GRID,
          }

          state.elements[componentSetId] = componentSet
          state.componentSets[componentSetId] = componentSet

          // Update each component to be part of the set
          componentIds.forEach((id, index) => {
            const comp = state.elements[id] as ComponentElement
            if (comp) {
              comp.componentSetId = componentSetId
              comp.variantConfig = {
                propertyValues: { Variant: variantValues[index] },
              }
              comp.parentId = componentSetId
              comp.x = comp.x - bounds.minX
              comp.y = comp.y - bounds.minY
              state.rootElementIds = state.rootElementIds.filter((rid) => rid !== id)
            }
          })

          state.rootElementIds.push(componentSetId)
          state.selectedIds = [componentSetId]
        })

        return componentSetId
      },

      addVariantToSet: (componentSetId: string, componentId?: string) => {
        const componentSet = get().elements[componentSetId] as ComponentSetElement
        if (!componentSet || componentSet.type !== 'component-set') return null

        // If componentId provided, add existing component
        if (componentId) {
          const component = get().elements[componentId] as ComponentElement
          if (!component || component.type !== 'component') return null

          set((state) => {
            const set = state.elements[componentSetId] as ComponentSetElement
            const comp = state.elements[componentId] as ComponentElement

            set.variantIds.push(componentId)
            comp.componentSetId = componentSetId
            comp.parentId = componentSetId

            // Add default variant config
            const defaultConfig: Record<string, string> = {}
            set.variantProperties.forEach((prop) => {
              defaultConfig[prop.name] = `${prop.name} ${set.variantIds.length}`
              if (!prop.values.includes(defaultConfig[prop.name])) {
                prop.values.push(defaultConfig[prop.name])
              }
            })
            comp.variantConfig = { propertyValues: defaultConfig }

            // Convert coordinates to local
            comp.x = comp.x - componentSet.x
            comp.y = comp.y - componentSet.y

            state.rootElementIds = state.rootElementIds.filter((rid) => rid !== componentId)
          })

          return componentId
        }

        // Create new variant by duplicating the default variant
        const defaultVariant = get().elements[componentSet.defaultVariantId] as ComponentElement
        if (!defaultVariant) return null

        const newVariantId = generateId()
        const now = Date.now()

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          const set = state.elements[componentSetId] as ComponentSetElement

          // Create new component as variant
          const newVariant: ComponentElement = {
            ...JSON.parse(JSON.stringify(defaultVariant)),
            id: newVariantId,
            name: `${defaultVariant.name} ${set.variantIds.length + 1}`,
            x: (set.variantIds.length % set.variantGrid.columns) * (defaultVariant.width + set.variantGrid.spacing),
            y: Math.floor(set.variantIds.length / set.variantGrid.columns) * (defaultVariant.height + set.variantGrid.spacing),
            parentId: componentSetId,
            componentSetId: componentSetId,
            createdAt: now,
            updatedAt: now,
            properties: [],
          }

          // Set variant config
          const defaultConfig: Record<string, string> = {}
          set.variantProperties.forEach((prop) => {
            defaultConfig[prop.name] = `${prop.name} ${set.variantIds.length + 1}`
            if (!prop.values.includes(defaultConfig[prop.name])) {
              prop.values.push(defaultConfig[prop.name])
            }
          })
          newVariant.variantConfig = { propertyValues: defaultConfig }

          state.elements[newVariantId] = newVariant
          state.components[newVariantId] = newVariant
          set.variantIds.push(newVariantId)

          // Update component set bounds
          const allVariants = set.variantIds.map((id) => state.elements[id]).filter(Boolean)
          const maxRight = Math.max(...allVariants.map((v) => v.x + v.width))
          const maxBottom = Math.max(...allVariants.map((v) => v.y + v.height))
          set.width = maxRight
          set.height = maxBottom

          // Also duplicate children of the default variant
          const defaultChildren = Object.values(state.elements).filter(
            (el) => el.parentId === defaultVariant.id
          )
          defaultChildren.forEach((child) => {
            const newChildId = generateId()
            const newChild = {
              ...JSON.parse(JSON.stringify(child)),
              id: newChildId,
              parentId: newVariantId,
              createdAt: now,
              updatedAt: now,
            }
            state.elements[newChildId] = newChild
          })
        })

        return newVariantId
      },

      removeVariantFromSet: (componentSetId: string, variantId: string) => {
        const componentSet = get().elements[componentSetId] as ComponentSetElement
        if (!componentSet || componentSet.type !== 'component-set') return
        if (componentSet.variantIds.length <= 1) return // Can't remove the last variant

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          const set = state.elements[componentSetId] as ComponentSetElement

          // Remove variant from set
          set.variantIds = set.variantIds.filter((id) => id !== variantId)

          // Update default if needed
          if (set.defaultVariantId === variantId) {
            set.defaultVariantId = set.variantIds[0]
          }

          // Delete the variant component and its children
          const deleteRecursive = (elementId: string) => {
            const children = Object.values(state.elements).filter(
              (el) => el.parentId === elementId
            )
            children.forEach((child) => deleteRecursive(child.id))
            delete state.elements[elementId]
            delete state.components[elementId]
          }
          deleteRecursive(variantId)
        })
      },

      addVariantProperty: (componentSetId: string, property: VariantProperty) => {
        const componentSet = get().elements[componentSetId] as ComponentSetElement
        if (!componentSet || componentSet.type !== 'component-set') return

        set((state) => {
          const set = state.elements[componentSetId] as ComponentSetElement
          set.variantProperties.push(property)

          // Add default value to all variants
          set.variantIds.forEach((variantId) => {
            const variant = state.elements[variantId] as ComponentElement
            if (variant?.variantConfig) {
              variant.variantConfig.propertyValues[property.name] = property.defaultValue
            }
          })

          set.updatedAt = Date.now()
        })
      },

      updateVariantProperty: (
        componentSetId: string,
        propertyName: string,
        updates: Partial<VariantProperty>
      ) => {
        const componentSet = get().elements[componentSetId] as ComponentSetElement
        if (!componentSet || componentSet.type !== 'component-set') return

        set((state) => {
          const set = state.elements[componentSetId] as ComponentSetElement
          const propIndex = set.variantProperties.findIndex((p) => p.name === propertyName)
          if (propIndex !== -1) {
            Object.assign(set.variantProperties[propIndex], updates)
          }
          set.updatedAt = Date.now()
        })
      },

      removeVariantProperty: (componentSetId: string, propertyName: string) => {
        const componentSet = get().elements[componentSetId] as ComponentSetElement
        if (!componentSet || componentSet.type !== 'component-set') return
        if (componentSet.variantProperties.length <= 1) return // Keep at least one property

        set((state) => {
          const set = state.elements[componentSetId] as ComponentSetElement
          set.variantProperties = set.variantProperties.filter((p) => p.name !== propertyName)

          // Remove property from all variants
          set.variantIds.forEach((variantId) => {
            const variant = state.elements[variantId] as ComponentElement
            if (variant?.variantConfig) {
              delete variant.variantConfig.propertyValues[propertyName]
            }
          })

          set.updatedAt = Date.now()
        })
      },

      setVariantConfig: (componentId: string, config: VariantConfig) => {
        const component = get().elements[componentId] as ComponentElement
        if (!component || component.type !== 'component') return

        set((state) => {
          const comp = state.elements[componentId] as ComponentElement
          comp.variantConfig = config
          comp.updatedAt = Date.now()
        })
      },

      getComponentSetVariants: (componentSetId: string) => {
        const componentSet = get().elements[componentSetId] as ComponentSetElement
        if (!componentSet || componentSet.type !== 'component-set') return []

        return componentSet.variantIds
          .map((id) => get().elements[id] as ComponentElement)
          .filter(Boolean)
      },

      switchInstanceVariant: (instanceId: string, variantValues: Record<string, string>) => {
        const instance = get().elements[instanceId] as InstanceElement
        if (!instance || instance.type !== 'instance') return

        const component = get().elements[instance.componentId] as ComponentElement
        if (!component || !component.componentSetId) return

        const componentSet = get().elements[component.componentSetId] as ComponentSetElement
        if (!componentSet) return

        // Find the variant that matches the requested values
        const targetVariant = componentSet.variantIds
          .map((id) => get().elements[id] as ComponentElement)
          .find((variant) => {
            if (!variant?.variantConfig) return false
            return Object.entries(variantValues).every(
              ([key, value]) => variant.variantConfig?.propertyValues[key] === value
            )
          })

        if (!targetVariant) return

        set((state) => {
          const inst = state.elements[instanceId] as InstanceElement
          inst.componentId = targetVariant.id
          inst.selectedVariant = variantValues
          inst.updatedAt = Date.now()
        })
      },

      getAvailableComponentSets: () => {
        return Object.values(get().elements).filter(
          (el): el is ComponentSetElement => el.type === 'component-set'
        )
      },

      // Component Properties
      addComponentProperty: (componentId: string, property: ComponentProperty) => {
        const component = get().elements[componentId] as ComponentElement
        if (!component || component.type !== 'component') return

        set((state) => {
          const comp = state.elements[componentId] as ComponentElement
          if (!comp.properties) {
            comp.properties = []
          }
          comp.properties.push(property)
          comp.updatedAt = Date.now()
        })
      },

      updateComponentProperty: (
        componentId: string,
        propertyName: string,
        updates: Partial<ComponentProperty>
      ) => {
        const component = get().elements[componentId] as ComponentElement
        if (!component || component.type !== 'component' || !component.properties) return

        set((state) => {
          const comp = state.elements[componentId] as ComponentElement
          const propIndex = comp.properties.findIndex((p) => p.name === propertyName)
          if (propIndex !== -1) {
            Object.assign(comp.properties[propIndex], updates)
          }
          comp.updatedAt = Date.now()
        })
      },

      removeComponentProperty: (componentId: string, propertyName: string) => {
        const component = get().elements[componentId] as ComponentElement
        if (!component || component.type !== 'component' || !component.properties) return

        set((state) => {
          const comp = state.elements[componentId] as ComponentElement
          comp.properties = comp.properties.filter((p) => p.name !== propertyName)
          comp.updatedAt = Date.now()
        })
      },

      setInstancePropertyValue: (
        instanceId: string,
        propertyName: string,
        value: string | boolean
      ) => {
        const instance = get().elements[instanceId] as InstanceElement
        if (!instance || instance.type !== 'instance') return

        set((state) => {
          const inst = state.elements[instanceId] as InstanceElement
          if (!inst.propertyOverrides) {
            inst.propertyOverrides = {}
          }
          inst.propertyOverrides[propertyName] = value
          inst.updatedAt = Date.now()
        })
      },

      // Auto Layout
      enableAutoLayout: (frameId: string) => {
        const frame = get().elements[frameId] as FrameElement
        if (!frame || frame.type !== 'frame') return

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          const f = state.elements[frameId] as FrameElement
          f.autoLayout = {
            ...DEFAULT_AUTO_LAYOUT_SETTINGS,
            enabled: true,
          }
          f.updatedAt = Date.now()
        })
      },

      disableAutoLayout: (frameId: string) => {
        const frame = get().elements[frameId] as FrameElement
        if (!frame || frame.type !== 'frame' || !frame.autoLayout) return

        set((state) => {
          const f = state.elements[frameId] as FrameElement
          if (f.autoLayout) {
            f.autoLayout.enabled = false
          }
          f.updatedAt = Date.now()
        })
      },

      updateAutoLayoutSettings: (frameId: string, settings: Partial<AutoLayoutSettings>) => {
        const frame = get().elements[frameId] as FrameElement
        if (!frame || frame.type !== 'frame') return

        set((state) => {
          const f = state.elements[frameId] as FrameElement
          if (!f.autoLayout) {
            f.autoLayout = { ...DEFAULT_AUTO_LAYOUT_SETTINGS }
          }
          Object.assign(f.autoLayout, settings)
          f.updatedAt = Date.now()
        })
      },

      setChildLayoutProps: (elementId: string, props: Partial<ChildLayoutProps>) => {
        const element = get().elements[elementId]
        if (!element) return

        set((state) => {
          const el = state.elements[elementId]
          if (!el.layoutProps) {
            el.layoutProps = {
              absolutePosition: false,
              resizeWidth: 'fixed',
              resizeHeight: 'fixed',
            }
          }
          Object.assign(el.layoutProps, props)
          el.updatedAt = Date.now()
        })
      },

      toggleAbsolutePosition: (elementId: string) => {
        const element = get().elements[elementId]
        if (!element) return

        set((state) => {
          const el = state.elements[elementId]
          if (!el.layoutProps) {
            el.layoutProps = {
              absolutePosition: true,
              resizeWidth: 'fixed',
              resizeHeight: 'fixed',
            }
          } else {
            el.layoutProps.absolutePosition = !el.layoutProps.absolutePosition
          }
          el.updatedAt = Date.now()
        })
      },

      // Constraints
      updateConstraints: (elementId: string, constraints: Partial<LayoutConstraints>) => {
        const element = get().elements[elementId]
        if (!element) return

        set((state) => {
          const el = state.elements[elementId]
          if (!el.constraints) {
            el.constraints = { ...DEFAULT_CONSTRAINTS }
          }
          Object.assign(el.constraints, constraints)
          el.updatedAt = Date.now()
        })
      },

      applyConstraintsOnResize: (frameId: string, newWidth: number, newHeight: number) => {
        const frame = get().elements[frameId]
        if (!frame || (frame.type !== 'frame' && frame.type !== 'component')) return

        const oldWidth = frame.width
        const oldHeight = frame.height

        // Skip if no size change
        if (oldWidth === newWidth && oldHeight === newHeight) return

        set((state) => {
          // Get all direct children of the frame
          const children = Object.values(state.elements).filter(
            (el) => el.parentId === frameId
          )

          children.forEach((child) => {
            const constraints = child.constraints || DEFAULT_CONSTRAINTS

            // Horizontal constraint
            switch (constraints.horizontal) {
              case 'left':
                // Position from left edge stays fixed (default behavior)
                break
              case 'right':
                // Position from right edge stays fixed
                child.x = child.x + (newWidth - oldWidth)
                break
              case 'left-right':
                // Both edges pinned - element stretches
                child.width = child.width + (newWidth - oldWidth)
                break
              case 'center':
                // Centered horizontally
                child.x = child.x + (newWidth - oldWidth) / 2
                break
              case 'scale':
                // Proportionally scale position and size
                const scaleX = newWidth / oldWidth
                child.x = child.x * scaleX
                child.width = child.width * scaleX
                break
            }

            // Vertical constraint
            switch (constraints.vertical) {
              case 'top':
                // Position from top edge stays fixed (default behavior)
                break
              case 'bottom':
                // Position from bottom edge stays fixed
                child.y = child.y + (newHeight - oldHeight)
                break
              case 'top-bottom':
                // Both edges pinned - element stretches
                child.height = child.height + (newHeight - oldHeight)
                break
              case 'center':
                // Centered vertically
                child.y = child.y + (newHeight - oldHeight) / 2
                break
              case 'scale':
                // Proportionally scale position and size
                const scaleY = newHeight / oldHeight
                child.y = child.y * scaleY
                child.height = child.height * scaleY
                break
            }

            child.updatedAt = Date.now()
          })
        })
      },

      // Layout Grids
      addLayoutGrid: (frameId: string, gridType: LayoutGridType) => {
        const frame = get().elements[frameId] as FrameElement
        if (!frame || frame.type !== 'frame') return null

        const gridId = generateId()

        let newGrid: LayoutGrid
        switch (gridType) {
          case 'grid':
            newGrid = { ...DEFAULT_UNIFORM_GRID, id: gridId }
            break
          case 'columns':
            newGrid = { ...DEFAULT_COLUMN_GRID, id: gridId }
            break
          case 'rows':
            newGrid = { ...DEFAULT_ROW_GRID, id: gridId }
            break
          default:
            return null
        }

        set((state) => {
          const f = state.elements[frameId] as FrameElement
          if (!f.layoutGrids) {
            f.layoutGrids = []
          }
          f.layoutGrids.push(newGrid)
          f.updatedAt = Date.now()
        })

        return gridId
      },

      updateLayoutGrid: (frameId: string, gridId: string, updates: Partial<LayoutGrid>) => {
        const frame = get().elements[frameId] as FrameElement
        if (!frame || frame.type !== 'frame' || !frame.layoutGrids) return

        set((state) => {
          const f = state.elements[frameId] as FrameElement
          if (f.layoutGrids) {
            const gridIndex = f.layoutGrids.findIndex((g) => g.id === gridId)
            if (gridIndex !== -1) {
              Object.assign(f.layoutGrids[gridIndex], updates)
            }
          }
          f.updatedAt = Date.now()
        })
      },

      removeLayoutGrid: (frameId: string, gridId: string) => {
        const frame = get().elements[frameId] as FrameElement
        if (!frame || frame.type !== 'frame' || !frame.layoutGrids) return

        set((state) => {
          const f = state.elements[frameId] as FrameElement
          if (f.layoutGrids) {
            f.layoutGrids = f.layoutGrids.filter((g) => g.id !== gridId)
          }
          f.updatedAt = Date.now()
        })
      },

      toggleLayoutGridVisibility: (frameId: string, gridId: string) => {
        const frame = get().elements[frameId] as FrameElement
        if (!frame || frame.type !== 'frame' || !frame.layoutGrids) return

        set((state) => {
          const f = state.elements[frameId] as FrameElement
          if (f.layoutGrids) {
            const grid = f.layoutGrids.find((g) => g.id === gridId)
            if (grid) {
              grid.visible = !grid.visible
            }
          }
          f.updatedAt = Date.now()
        })
      },

      // Text Styles
      createTextStyle: (name: string, style: TextStyle) => {
        const id = generateId()
        const now = Date.now()

        set((state) => {
          state.textStyles[id] = {
            id,
            name,
            style,
            createdAt: now,
            updatedAt: now,
          }
        })

        return id
      },

      updateTextStyle: (id: string, updates: Partial<SavedTextStyle>) => {
        set((state) => {
          if (state.textStyles[id]) {
            Object.assign(state.textStyles[id], {
              ...updates,
              updatedAt: Date.now(),
            })
          }
        })
      },

      deleteTextStyle: (id: string) => {
        set((state) => {
          delete state.textStyles[id]
        })
      },

      applyTextStyle: (elementId: string, styleId: string) => {
        const element = get().elements[elementId]
        const style = get().textStyles[styleId]
        if (!element || !style || element.type !== 'text') return

        set((state) => {
          const el = state.elements[elementId]
          if (el.type === 'text') {
            el.textStyle = { ...style.style }
            el.updatedAt = Date.now()
          }
        })

        get().pushHistory()
      },

      // Color Styles
      createColorStyle: (name: string, fill: Fill) => {
        const id = generateId()
        const now = Date.now()

        set((state) => {
          state.colorStyles[id] = {
            id,
            name,
            fill,
            createdAt: now,
            updatedAt: now,
          }
        })

        return id
      },

      updateColorStyle: (id: string, updates: Partial<SavedColorStyle>) => {
        set((state) => {
          if (state.colorStyles[id]) {
            Object.assign(state.colorStyles[id], {
              ...updates,
              updatedAt: Date.now(),
            })
          }
        })
      },

      deleteColorStyle: (id: string) => {
        set((state) => {
          delete state.colorStyles[id]
        })
      },

      applyColorStyle: (elementId: string, styleId: string) => {
        const element = get().elements[elementId]
        const style = get().colorStyles[styleId]
        if (!element || !style) return

        set((state) => {
          const el = state.elements[elementId]
          el.fills = [{ ...style.fill }]
          el.updatedAt = Date.now()
        })

        get().pushHistory()
      },

      // Effect Styles
      createEffectStyle: (name: string, effects: Effect[]) => {
        const id = generateId()
        const now = Date.now()

        set((state) => {
          state.effectStyles[id] = {
            id,
            name,
            effects,
            createdAt: now,
            updatedAt: now,
          }
        })

        return id
      },

      updateEffectStyle: (id: string, updates: Partial<SavedEffectStyle>) => {
        set((state) => {
          if (state.effectStyles[id]) {
            Object.assign(state.effectStyles[id], {
              ...updates,
              updatedAt: Date.now(),
            })
          }
        })
      },

      deleteEffectStyle: (id: string) => {
        set((state) => {
          delete state.effectStyles[id]
        })
      },

      applyEffectStyle: (elementId: string, styleId: string) => {
        const element = get().elements[elementId]
        const style = get().effectStyles[styleId]
        if (!element || !style) return

        set((state) => {
          const el = state.elements[elementId]
          el.effects = [...style.effects]
          el.updatedAt = Date.now()
        })

        get().pushHistory()
      },

      // Copy/Paste Styles
      copyStyles: (elementId: string) => {
        const element = get().elements[elementId]
        if (!element) return

        styleClipboard = {
          fills: JSON.parse(JSON.stringify(element.fills)),
          strokes: JSON.parse(JSON.stringify(element.strokes)),
          effects: JSON.parse(JSON.stringify(element.effects)),
        }
      },

      pasteStyles: (elementIds: string[]) => {
        if (!styleClipboard) return

        set((state) => {
          state.past.push({
            elements: JSON.parse(JSON.stringify(state.elements)),
            rootElementIds: [...state.rootElementIds],
          })
          state.future = []

          elementIds.forEach((id) => {
            const el = state.elements[id]
            if (el) {
              el.fills = JSON.parse(JSON.stringify(styleClipboard!.fills))
              el.strokes = JSON.parse(JSON.stringify(styleClipboard!.strokes))
              el.effects = JSON.parse(JSON.stringify(styleClipboard!.effects))
              el.updatedAt = Date.now()
            }
          })
        })
      },

      // Prototype Mode
      togglePrototypeMode: () => {
        set((state) => {
          state.prototypeMode = !state.prototypeMode
        })
      },

      setPrototypeMode: (enabled: boolean) => {
        set((state) => {
          state.prototypeMode = enabled
        })
      },

      // Prototype Connections
      addPrototypeConnection: (sourceId: string) => {
        const connectionId = generateId()

        set((state) => {
          state.prototypeConnections[connectionId] = {
            id: connectionId,
            sourceId,
            interactions: [],
          }
        })

        return connectionId
      },

      removePrototypeConnection: (connectionId: string) => {
        set((state) => {
          delete state.prototypeConnections[connectionId]
        })
      },

      updatePrototypeConnection: (connectionId: string, updates: Partial<PrototypeConnection>) => {
        set((state) => {
          if (state.prototypeConnections[connectionId]) {
            Object.assign(state.prototypeConnections[connectionId], updates)
          }
        })
      },

      addInteraction: (connectionId: string, trigger: TriggerConfig, action: Action) => {
        const interactionId = generateId()

        set((state) => {
          const connection = state.prototypeConnections[connectionId]
          if (connection) {
            connection.interactions.push({
              id: interactionId,
              trigger,
              action,
            })
          }
        })

        return interactionId
      },

      removeInteraction: (connectionId: string, interactionId: string) => {
        set((state) => {
          const connection = state.prototypeConnections[connectionId]
          if (connection) {
            connection.interactions = connection.interactions.filter(
              (i) => i.id !== interactionId
            )
          }
        })
      },

      updateInteraction: (
        connectionId: string,
        interactionId: string,
        updates: Partial<Interaction>
      ) => {
        set((state) => {
          const connection = state.prototypeConnections[connectionId]
          if (connection) {
            const interaction = connection.interactions.find((i) => i.id === interactionId)
            if (interaction) {
              Object.assign(interaction, updates)
            }
          }
        })
      },

      getConnectionsForElement: (elementId: string) => {
        const { prototypeConnections } = get()
        return Object.values(prototypeConnections).filter((c) => c.sourceId === elementId)
      },

      getAllConnections: () => {
        return Object.values(get().prototypeConnections)
      },

      getFrames: () => {
        const { elements } = get()
        return Object.values(elements).filter((el) => el.type === 'frame')
      },

      // Present Mode
      togglePresentMode: () => {
        const { presentMode } = get()
        if (presentMode) {
          get().stopPresentation()
        } else {
          get().startPresentation()
        }
      },

      startPresentation: (startingFrameId?: string) => {
        const frames = get().getFrames()
        if (frames.length === 0) return

        const startFrame = startingFrameId
          ? frames.find((f) => f.id === startingFrameId)
          : frames[0]

        if (!startFrame) return

        set((state) => {
          state.presentMode = true
          state.presentSettings = {
            startingFrameId: startFrame.id,
            showDeviceFrame: false,
            backgroundColor: '#1a1a1a',
            showHotspotHints: true,
          }
          state.navigationHistory = [startFrame.id]
          state.currentOverlayId = null
        })
      },

      stopPresentation: () => {
        set((state) => {
          state.presentMode = false
          state.presentSettings = null
          state.navigationHistory = []
          state.currentOverlayId = null
        })
      },

      navigateToFrame: (frameId: string) => {
        const frame = get().elements[frameId]
        if (!frame || frame.type !== 'frame') return

        set((state) => {
          state.navigationHistory.push(frameId)
          state.currentOverlayId = null
        })
      },

      navigateBack: () => {
        set((state) => {
          if (state.navigationHistory.length > 1) {
            state.navigationHistory.pop()
            state.currentOverlayId = null
          }
        })
      },

      openOverlay: (overlayId: string) => {
        const frame = get().elements[overlayId]
        if (!frame || frame.type !== 'frame') return

        set((state) => {
          state.currentOverlayId = overlayId
        })
      },

      closeOverlay: () => {
        set((state) => {
          state.currentOverlayId = null
        })
      },

      updatePresentSettings: (settings: Partial<PresentSettings>) => {
        set((state) => {
          if (state.presentSettings) {
            Object.assign(state.presentSettings, settings)
          }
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
export const usePrototypeMode = () => useEditorStore((state) => state.prototypeMode)
export const usePresentMode = () => useEditorStore((state) => state.presentMode)
