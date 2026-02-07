import type { StateCreator } from 'zustand'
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
  Comment,
} from '@/features/elements/types'
import type { ToolType } from '@/features/tools/types'
import type { BooleanOperation } from '@/lib/booleanOperations'

// Re-export for convenience
export type {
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
  Comment,
  ToolType,
  BooleanOperation,
}

// ============================================
// STATE TYPES
// ============================================

export interface CoreState {
  documentName: string
  past: Array<{ elements: Record<string, Element>; rootElementIds: string[] }>
  future: Array<{ elements: Record<string, Element>; rootElementIds: string[] }>
}

export interface ElementsState {
  elements: Record<string, Element>
  rootElementIds: string[]
}

export interface SelectionState {
  selectedIds: string[]
  hoveredId: string | null
}

export interface Guide {
  id: string
  type: 'horizontal' | 'vertical'
  position: number  // Y position for horizontal, X position for vertical
}

export interface CanvasState {
  currentTool: ToolType
  isDrawing: boolean
  drawStartPoint: { x: number; y: number } | null
  zoom: number
  panX: number
  panY: number
  canvasWidth: number
  canvasHeight: number
  backgroundColor: string
  showGrid: boolean
  gridSize: number
  snapToGrid: boolean  // Snap elements to grid when moving
  snapToGuides: boolean  // Snap elements to guides when moving
  snapLine: { type: 'horizontal' | 'vertical'; position: number } | null  // Visual snap indicator
  showRulers: boolean  // Show/Hide rulers
  guides: Guide[]  // Horizontal and vertical guides
  hoveredElementId: string | null  // Element currently hovered (for measurements)
  altPressed: boolean  // Alt key pressed (for measurements)
  uiVisible: boolean  // Show/Hide UI panels
  clipboard: Element[]  // Copied elements for paste
  toastMessage: string | null  // Toast notification message
}

export interface PathState {
  activePathId: string | null
  pathPreviewPoint: Point | null
  selectedAnchorIndex: number | null
  isDraggingHandle: boolean
}

export interface ComponentsState {
  components: Record<string, ComponentElement>
  componentSets: Record<string, ComponentSetElement>
}

export interface StylesState {
  textStyles: Record<string, SavedTextStyle>
  colorStyles: Record<string, SavedColorStyle>
  effectStyles: Record<string, SavedEffectStyle>
}

export interface PrototypeState {
  prototypeMode: boolean
  prototypeConnections: Record<string, PrototypeConnection>
  presentMode: boolean
  presentSettings: PresentSettings | null
  navigationHistory: string[]
  currentOverlayId: string | null
}

export interface CommentsState {
  comments: Record<string, Comment>
  selectedCommentId: string | null
  showComments: boolean
  commentMode: boolean  // When true, clicking on canvas adds a comment
}

export interface EditorVersion {
  id: string
  name?: string  // Optional named version (e.g., "v1.0", "Final")
  description?: string
  timestamp: number
  snapshot: EditorState  // Full state snapshot
  isAutoSave: boolean
}

export interface HistoryState {
  versions: EditorVersion[]
  currentVersionId: string | null
  lastSavedAt: number | null
  isSaving: boolean
  autoSaveEnabled: boolean
  autoSaveInterval: number  // in milliseconds
}

// ============================================
// COMBINED STATE
// ============================================

export interface VariablesState {
  variables: Record<string, import('@/features/variables/types').Variable>
  variableBindings: Record<string, import('@/features/variables/types').VariableBinding[]>  // elementId -> bindings
}

export type EditorState = CoreState &
  ElementsState &
  SelectionState &
  CanvasState &
  PathState &
  ComponentsState &
  StylesState &
  PrototypeState &
  CommentsState &
  HistoryState &
  VariablesState

// ============================================
// ACTION TYPES
// ============================================

export interface CoreActions {
  setDocumentName: (name: string) => void
  pushHistory: () => void
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean
  screenToCanvas: (screenX: number, screenY: number) => { x: number; y: number }
}

export interface ElementsActions {
  addElement: (element: Omit<Element, 'id' | 'createdAt' | 'updatedAt' | 'order'>) => string
  updateElement: (id: string, updates: Partial<Element>) => void
  deleteElement: (id: string) => void
  deleteSelectedElements: () => void
  duplicateElement: (id: string) => string | null
  bringForward: (id: string) => void  // Move element one layer up
  sendBackward: (id: string) => void  // Move element one layer down
  bringToFront: (id: string) => void  // Move element to top layer
  sendToBack: (id: string) => void  // Move element to bottom layer
  getElementById: (id: string) => Element | undefined
  getSelectedElements: () => Element[]
  getChildrenOf: (parentId: string | null) => Element[]
}

export interface SelectionActions {
  select: (id: string) => void
  selectMultiple: (ids: string[]) => void
  addToSelection: (id: string) => void
  toggleSelection: (id: string) => void
  clearSelection: () => void
  selectAll: () => void
  setHovered: (id: string | null) => void
  selectSimilar: (id: string, mode?: 'full' | 'color-only', addToSelection?: boolean) => void
}

export interface CanvasActions {
  setTool: (tool: ToolType) => void
  startDrawing: (point: { x: number; y: number }) => void
  finishDrawing: () => void
  cancelDrawing: () => void
  setZoom: (zoom: number) => void
  zoomIn: () => void
  zoomOut: () => void
  resetView: () => void
  zoomToFit: () => void  // Zoom to fit all content
  zoomToSelection: () => void  // Zoom to fit selected elements
  navigateToNextFrame: () => void  // Navigate to next frame
  navigateToPreviousFrame: () => void  // Navigate to previous frame
  setPan: (x: number, y: number) => void
  panBy: (dx: number, dy: number) => void
  setCanvasSize: (width: number, height: number) => void
  setBackgroundColor: (color: string) => void
  toggleGrid: () => void
  toggleSnapToGrid: () => void  // Toggle snap to grid
  toggleSnapToGuides: () => void  // Toggle snap to guides
  setSnapLine: (type: 'horizontal' | 'vertical', position: number) => void  // Show snap indicator
  clearSnapLine: () => void  // Hide snap indicator
  setHoveredElement: (elementId: string | null) => void  // Set hovered element for measurements
  setAltPressed: (pressed: boolean) => void  // Set Alt key state for measurements
  toggleRulers: () => void  // Show/Hide rulers
  addGuide: (type: 'horizontal' | 'vertical', position: number) => string  // Add guide, returns id
  removeGuide: (id: string) => void  // Remove guide
  updateGuide: (id: string, position: number) => void  // Update guide position
  clearGuides: () => void  // Remove all guides
  toggleUI: () => void  // Show/Hide UI panels
  copyElements: () => void  // Copy selected elements to clipboard
  pasteElements: () => void  // Paste elements from clipboard
  showToast: (message: string) => void  // Show toast notification
  clearToast: () => void  // Clear toast notification
}

export interface AlignmentActions {
  alignLeft: () => void
  alignRight: () => void
  alignCenter: () => void
  alignTop: () => void
  alignBottom: () => void
  alignMiddle: () => void
  distributeHorizontal: () => void
  distributeVertical: () => void
  groupSelected: () => void
  ungroupSelected: () => void
}

export interface FrameActions {
  moveToFrame: (elementId: string, frameId: string | null) => void
  findFrameAtPoint: (x: number, y: number, excludeId?: string) => string | null
}

export interface BooleanActions {
  booleanUnion: () => void
  booleanSubtract: () => void
  booleanIntersect: () => void
  booleanExclude: () => void
  flattenSelection: () => void
  _performBooleanOp: (operation: BooleanOperation) => void
}

export interface PathActions {
  startPath: (point: Point) => string
  addPointToPath: (point: Point, dragPoint?: Point) => void
  finishPath: () => void
  closePath: () => void
  cancelPath: () => void
  setPathPreviewPoint: (point: Point | null) => void
  selectAnchorPoint: (index: number | null) => void
  moveAnchorPoint: (pathId: string, anchorIndex: number, newPosition: Point) => void
  addAnchorPoint: (pathId: string, segmentIndex: number, position: Point) => void
  deleteAnchorPoint: (pathId: string, anchorIndex: number) => void
  convertAnchorPoint: (pathId: string, anchorIndex: number, type: 'corner' | 'smooth') => void
  updateControlPoint: (pathId: string, anchorIndex: number, handle: 'cp1' | 'cp2', position: Point) => void
  bendSegment: (pathId: string, segmentIndex: number, bendPoint: Point) => void
}

export interface MasksActions {
  useAsMask: () => void
  removeMask: (elementId: string) => void
  toggleMaskVisibility: (elementId: string) => void
  importSVG: (svgContent: string, position: { x: number; y: number }) => void
}

export interface ComponentsActions {
  createComponent: () => string | null
  createInstance: (componentId: string, position?: { x: number; y: number }) => string | null
  detachInstance: (instanceId: string) => void
  resetInstance: (instanceId: string) => void
  updateInstanceOverride: (instanceId: string, elementId: string, updates: Partial<Element>) => void
  getComponentChildren: (componentId: string) => Element[]
  swapInstance: (instanceId: string, newComponentId: string) => void
  getAvailableComponents: () => ComponentElement[]
}

export interface VariantsActions {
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
  addComponentProperty: (componentId: string, property: ComponentProperty) => void
  updateComponentProperty: (componentId: string, propertyName: string, updates: Partial<ComponentProperty>) => void
  removeComponentProperty: (componentId: string, propertyName: string) => void
  setInstancePropertyValue: (instanceId: string, propertyName: string, value: string | boolean) => void
}

export interface LayoutActions {
  enableAutoLayout: (frameId: string) => void
  disableAutoLayout: (frameId: string) => void
  updateAutoLayoutSettings: (frameId: string, settings: Partial<AutoLayoutSettings>) => void
  setChildLayoutProps: (elementId: string, props: Partial<ChildLayoutProps>) => void
  toggleAbsolutePosition: (elementId: string) => void
  updateConstraints: (elementId: string, constraints: Partial<LayoutConstraints>) => void
  applyConstraintsOnResize: (frameId: string, newWidth: number, newHeight: number) => void
  addLayoutGrid: (frameId: string, gridType: LayoutGridType) => string | null
  updateLayoutGrid: (frameId: string, gridId: string, updates: Partial<LayoutGrid>) => void
  removeLayoutGrid: (frameId: string, gridId: string) => void
  toggleLayoutGridVisibility: (frameId: string, gridId: string) => void
}

export interface StylesActions {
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
  copyStyles: (elementId: string) => void
  pasteStyles: (elementIds: string[]) => void
}

export interface PrototypeActions {
  togglePrototypeMode: () => void
  setPrototypeMode: (enabled: boolean) => void
  addPrototypeConnection: (sourceId: string) => string
  removePrototypeConnection: (connectionId: string) => void
  updatePrototypeConnection: (connectionId: string, updates: Partial<PrototypeConnection>) => void
  addInteraction: (connectionId: string, trigger: TriggerConfig, action: Action) => string
  removeInteraction: (connectionId: string, interactionId: string) => void
  updateInteraction: (connectionId: string, interactionId: string, updates: Partial<Interaction>) => void
  getConnectionsForElement: (elementId: string) => PrototypeConnection[]
  getAllConnections: () => PrototypeConnection[]
  getFrames: () => Element[]
  togglePresentMode: () => void
  startPresentation: (startingFrameId?: string) => void
  stopPresentation: () => void
  navigateToFrame: (frameId: string) => void
  navigateBack: () => void
  openOverlay: (overlayId: string) => void
  closeOverlay: () => void
  updatePresentSettings: (settings: Partial<PresentSettings>) => void
}

export interface CommentsActions {
  toggleCommentMode: () => void
  setCommentMode: (enabled: boolean) => void
  toggleShowComments: () => void
  addComment: (x: number, y: number, content: string, elementId?: string) => string
  updateComment: (commentId: string, content: string) => void
  deleteComment: (commentId: string) => void
  selectComment: (commentId: string | null) => void
  resolveComment: (commentId: string) => void
  reopenComment: (commentId: string) => void
  addReply: (commentId: string, content: string) => string
  updateReply: (commentId: string, replyId: string, content: string) => void
  deleteReply: (commentId: string, replyId: string) => void
  getCommentsForElement: (elementId: string) => Comment[]
  getAllComments: () => Comment[]
}

export interface HistoryActions {
  // Version management
  createVersion: (name?: string, description?: string) => string
  deleteVersion: (versionId: string) => void
  restoreVersion: (versionId: string) => void
  renameVersion: (versionId: string, name: string) => void
  updateVersionDescription: (versionId: string, description: string) => void

  // Autosave
  autoSave: () => void
  toggleAutoSave: () => void
  setAutoSaveInterval: (interval: number) => void
  setSaving: (isSaving: boolean) => void

  // Utility
  getVersions: () => EditorVersion[]
  getCurrentVersion: () => EditorVersion | null
  clearOldVersions: (keepCount: number) => void
}

// ============================================
// COMBINED ACTIONS
// ============================================

export interface VariablesActions {
  addVariable: (variable: Omit<import('@/features/variables/types').Variable, 'id'>) => string
  updateVariable: (id: string, updates: Partial<import('@/features/variables/types').Variable>) => void
  deleteVariable: (id: string) => void
  bindVariable: (elementId: string, variableId: string, property: string) => void
  unbindVariable: (elementId: string, property: string) => void
  applyVariableBindings: () => void
  exportVariablesJSON: () => string
  exportVariablesCSS: () => string
  importVariables: (json: string) => void
}

export type EditorActions = CoreActions &
  ElementsActions &
  SelectionActions &
  CanvasActions &
  AlignmentActions &
  FrameActions &
  BooleanActions &
  PathActions &
  MasksActions &
  ComponentsActions &
  VariantsActions &
  LayoutActions &
  StylesActions &
  PrototypeActions &
  CommentsActions &
  HistoryActions &
  VariablesActions

// ============================================
// FULL STORE TYPE
// ============================================

export type EditorStore = EditorState & EditorActions

// ============================================
// SLICE CREATOR TYPE
// ============================================

export type SliceCreator<T> = StateCreator<EditorStore, [['zustand/immer', never]], [], T>
