// ============================================
// BASE TYPES
// ============================================

export type ElementType =
  | 'rectangle'
  | 'ellipse'
  | 'line'
  | 'polygon'
  | 'star'
  | 'arc'
  | 'text'
  | 'frame'
  | 'image'
  | 'group'
  | 'path'
  | 'component'
  | 'instance'
  | 'component-set'

export type BlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten'

// ============================================
// GEOMETRY
// ============================================

export interface Point {
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

export interface Bounds {
  x: number
  y: number
  width: number
  height: number
}

// ============================================
// FILL TYPES
// ============================================

export type FillType = 'solid' | 'linear-gradient' | 'radial-gradient' | 'angular-gradient' | 'diamond-gradient' | 'image' | 'pattern'

export type ImageFillMode = 'fill' | 'fit' | 'crop' | 'tile'

// Built-in pattern types
export type PatternType =
  | 'stripes-horizontal'
  | 'stripes-vertical'
  | 'stripes-diagonal'
  | 'dots'
  | 'grid'
  | 'checkerboard'
  | 'crosshatch'
  | 'custom'

export interface SolidFill {
  type: 'solid'
  color: string
  opacity: number
}

export interface GradientStop {
  offset: number
  color: string
  opacity: number
}

export interface LinearGradientFill {
  type: 'linear-gradient'
  angle: number
  stops: GradientStop[]
  opacity: number
}

export interface RadialGradientFill {
  type: 'radial-gradient'
  centerX: number
  centerY: number
  radius: number
  stops: GradientStop[]
  opacity: number
}

export interface AngularGradientFill {
  type: 'angular-gradient'
  centerX: number
  centerY: number
  angle: number  // Starting angle in degrees
  stops: GradientStop[]
  opacity: number
}

export interface DiamondGradientFill {
  type: 'diamond-gradient'
  centerX: number
  centerY: number
  stops: GradientStop[]
  opacity: number
}

export interface ImageFill {
  type: 'image'
  src: string  // Data URL or image URL
  mode: ImageFillMode
  opacity: number
  scaleX?: number
  scaleY?: number
  offsetX?: number
  offsetY?: number
}

export interface PatternFill {
  type: 'pattern'
  patternType: PatternType
  foregroundColor: string  // Pattern line/dot color
  backgroundColor: string  // Background color
  opacity: number
  scale: number           // Pattern scale (1 = 100%)
  rotation: number        // Pattern rotation in degrees
  spacing: number         // Spacing between pattern elements
  // For custom patterns
  customSrc?: string      // Custom pattern image URL/data URL
}

export type Fill = SolidFill | LinearGradientFill | RadialGradientFill | AngularGradientFill | DiamondGradientFill | ImageFill | PatternFill

// ============================================
// STROKE TYPES
// ============================================

export type StrokeAlign = 'inside' | 'center' | 'outside'
export type StrokeCap = 'butt' | 'round' | 'square'
export type StrokeJoin = 'miter' | 'round' | 'bevel'

export interface Stroke {
  color: string
  width: number
  opacity: number
  align: StrokeAlign
  cap: StrokeCap
  join: StrokeJoin
  dash?: number[]
}

// ============================================
// EFFECT TYPES
// ============================================

export type EffectType = 'drop-shadow' | 'inner-shadow' | 'layer-blur' | 'background-blur' | 'noise'

export interface DropShadowEffect {
  type: 'drop-shadow'
  offsetX: number
  offsetY: number
  blur: number
  color: string
  opacity: number
}

export interface InnerShadowEffect {
  type: 'inner-shadow'
  offsetX: number
  offsetY: number
  blur: number
  color: string
  opacity: number
}

export interface LayerBlurEffect {
  type: 'layer-blur'
  blur: number
}

export interface BackgroundBlurEffect {
  type: 'background-blur'
  blur: number
}

export type NoiseType = 'gaussian' | 'uniform'

export interface NoiseEffect {
  type: 'noise'
  noiseType: NoiseType
  intensity: number  // 0-1
}

export type Effect = DropShadowEffect | InnerShadowEffect | LayerBlurEffect | BackgroundBlurEffect | NoiseEffect

// ============================================
// TEXT TYPES
// ============================================

export type TextAlign = 'left' | 'center' | 'right' | 'justify'
export type TextVerticalAlign = 'top' | 'middle' | 'bottom'
export type FontWeight = 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900
export type FontStyle = 'normal' | 'italic'
export type TextDecoration = 'none' | 'underline' | 'line-through'
export type ListType = 'none' | 'bullet' | 'numbered'
export type TextCase = 'none' | 'uppercase' | 'lowercase' | 'capitalize'

export interface TextStyle {
  fontFamily: string
  fontSize: number
  fontWeight: FontWeight
  fontStyle: FontStyle
  lineHeight: number
  letterSpacing: number
  textAlign: TextAlign
  verticalAlign: TextVerticalAlign
  textDecoration: TextDecoration
  // Advanced text features
  textCase: TextCase
  paragraphSpacing: number  // Space between paragraphs
  paragraphIndent: number   // First line indent
  listType: ListType        // List formatting
  listIndent: number        // List indentation
}

// ============================================
// CORNER RADIUS
// ============================================

export interface CornerRadius {
  topLeft: number
  topRight: number
  bottomRight: number
  bottomLeft: number
  uniform: boolean
}

// ============================================
// BASE ELEMENT
// ============================================

export interface BaseElement {
  id: string
  type: ElementType
  name: string

  // Transform
  x: number
  y: number
  width: number
  height: number
  rotation: number
  scaleX: number  // 1 = normal, -1 = flipped horizontally
  scaleY: number  // 1 = normal, -1 = flipped vertically
  lockAspectRatio: boolean  // Maintain proportions when resizing

  // Hierarchy
  parentId: string | null
  order: number

  // Visibility
  visible: boolean
  locked: boolean
  opacity: number
  blendMode: BlendMode

  // Appearance
  fills: Fill[]
  strokes: Stroke[]
  effects: Effect[]

  // Masking
  maskId?: string  // ID of the element used as mask
  isMask?: boolean // Whether this element is used as a mask
  maskVisible?: boolean // Whether to show the mask outline

  // Layout (for children in Auto Layout frames)
  layoutProps?: ChildLayoutProps

  // Constraints (for children in frames - defines resize behavior)
  constraints?: LayoutConstraints

  // Meta
  createdAt: number
  updatedAt: number
}

// ============================================
// SPECIFIC ELEMENTS
// ============================================

export interface RectangleElement extends BaseElement {
  type: 'rectangle'
  cornerRadius: CornerRadius
}

export interface EllipseElement extends BaseElement {
  type: 'ellipse'
}

export interface LineElement extends BaseElement {
  type: 'line'
  points: Point[]
}

export interface PolygonElement extends BaseElement {
  type: 'polygon'
  points: Point[]
  closed: boolean
  sides: number
}

export interface TextElement extends BaseElement {
  type: 'text'
  text: string
  textStyle: TextStyle
  autoWidth: boolean
  autoHeight: boolean
}

// ============================================
// AUTO LAYOUT TYPES
// ============================================

export type LayoutDirection = 'horizontal' | 'vertical'
export type LayoutAlignment = 'start' | 'center' | 'end' | 'stretch'
export type LayoutDistribution = 'packed' | 'space-between' | 'space-around'
export type ResizeMode = 'fixed' | 'hug' | 'fill'
export type StackingOrder = 'first-on-top' | 'last-on-top'

export interface AutoLayoutPadding {
  top: number
  right: number
  bottom: number
  left: number
  uniform: boolean
}

export interface AutoLayoutSettings {
  enabled: boolean
  direction: LayoutDirection
  gap: number  // Space between items
  padding: AutoLayoutPadding
  primaryAxisAlignment: LayoutDistribution
  counterAxisAlignment: LayoutAlignment
  wrap: boolean  // Enable wrap to new rows/columns
  stackingOrder: StackingOrder
}

export interface LayoutConstraints {
  horizontal: 'left' | 'right' | 'left-right' | 'center' | 'scale'
  vertical: 'top' | 'bottom' | 'top-bottom' | 'center' | 'scale'
}

// ============================================
// LAYOUT GRIDS
// ============================================

export type LayoutGridType = 'grid' | 'columns' | 'rows'

export interface BaseLayoutGrid {
  id: string
  visible: boolean
  color: string
  opacity: number
}

export interface UniformGrid extends BaseLayoutGrid {
  type: 'grid'
  size: number  // Size of each grid cell
}

export interface ColumnGrid extends BaseLayoutGrid {
  type: 'columns'
  count: number       // Number of columns
  width: 'auto' | number  // 'auto' = stretch to fill, or fixed width
  gutter: number      // Space between columns
  margin: number      // Margin on left/right edges
  offset: number      // Offset from left
  alignment: 'left' | 'center' | 'right' | 'stretch'
}

export interface RowGrid extends BaseLayoutGrid {
  type: 'rows'
  count: number       // Number of rows
  height: 'auto' | number  // 'auto' = stretch to fill, or fixed height
  gutter: number      // Space between rows
  margin: number      // Margin on top/bottom edges
  offset: number      // Offset from top
  alignment: 'top' | 'center' | 'bottom' | 'stretch'
}

export type LayoutGrid = UniformGrid | ColumnGrid | RowGrid

export interface FrameElement extends BaseElement {
  type: 'frame'
  cornerRadius: CornerRadius
  clipContent: boolean
  // Auto Layout
  autoLayout?: AutoLayoutSettings
  layoutConstraints?: LayoutConstraints
  // Layout Grids
  layoutGrids?: LayoutGrid[]
}

// Child element layout properties
export interface ChildLayoutProps {
  // Absolute positioning - ignore auto layout
  absolutePosition?: boolean
  // Resize behavior within auto layout parent
  resizeWidth?: ResizeMode
  resizeHeight?: ResizeMode
  // Min/Max constraints
  minWidth?: number
  maxWidth?: number
  minHeight?: number
  maxHeight?: number
}

export interface ImageElement extends BaseElement {
  type: 'image'
  src: string
  originalWidth: number
  originalHeight: number
}

export interface StarElement extends BaseElement {
  type: 'star'
  points: Point[]
  numPoints: number
  innerRadius: number
}

export interface ArcElement extends BaseElement {
  type: 'arc'
  startAngle: number  // в градусах (0-360)
  endAngle: number    // в градусах (0-360)
  innerRadius: number // 0-1 (0 = pie, >0 = donut)
}

export interface GroupElement extends BaseElement {
  type: 'group'
}

export interface PathElement extends BaseElement {
  type: 'path'
  points: Point[]  // Anchor points
  closed: boolean
  controlPoints: {
    [anchorIndex: number]: {
      cp1?: Point  // Control point before anchor
      cp2?: Point  // Control point after anchor
      type: 'corner' | 'smooth'  // Point type
    }
  }
}

// ============================================
// COMPONENT TYPES
// ============================================

// Component Property Types
export type ComponentPropertyType = 'boolean' | 'text' | 'instance-swap' | 'variant'

export interface BooleanProperty {
  type: 'boolean'
  name: string
  defaultValue: boolean
  // Which layers this property controls (visibility)
  affectedLayerIds: string[]
}

export interface TextProperty {
  type: 'text'
  name: string
  defaultValue: string
  // Which text layer this property controls
  affectedLayerId: string
  characterLimit?: number
}

export interface InstanceSwapProperty {
  type: 'instance-swap'
  name: string
  defaultComponentId: string
  // Which instance layer this property controls
  affectedLayerId: string
  // Preferred components to show in the swap menu
  preferredValues: string[]
  // Allowed component types (by name pattern)
  allowedTypes?: string[]
}

export interface VariantProperty {
  type: 'variant'
  name: string  // e.g., "State", "Size", "Type"
  values: string[]  // e.g., ["Default", "Hover", "Pressed"]
  defaultValue: string
}

export type ComponentProperty =
  | BooleanProperty
  | TextProperty
  | InstanceSwapProperty
  | VariantProperty

// Variant configuration for a specific component in a set
export interface VariantConfig {
  // The property values that identify this variant
  // e.g., { "State": "Hover", "Size": "Large" }
  propertyValues: Record<string, string>
}

export interface ComponentElement extends BaseElement {
  type: 'component'
  // Component is like a frame but can be instantiated
  cornerRadius: CornerRadius
  clipContent: boolean
  // Component metadata
  description?: string
  // Child element IDs are stored via parentId on children

  // Component Properties
  properties: ComponentProperty[]

  // If part of a ComponentSet, this stores the variant configuration
  variantConfig?: VariantConfig

  // ID of the ComponentSet this component belongs to (if any)
  componentSetId?: string
}

export interface InstanceElement extends BaseElement {
  type: 'instance'
  // Reference to the main component
  componentId: string
  // Overrides: properties that differ from the main component
  overrides: {
    [elementId: string]: Partial<Element>
  }
  // Instance can have its own corner radius and clip settings
  cornerRadius: CornerRadius
  clipContent: boolean

  // Property value overrides for this instance
  propertyOverrides: Record<string, string | boolean>

  // For variant-based components: current variant selection
  selectedVariant?: Record<string, string>
}

// ============================================
// COMPONENT SET (Variants Container)
// ============================================

export interface ComponentSetElement extends BaseElement {
  type: 'component-set'
  // ComponentSet is a container for variant components
  cornerRadius: CornerRadius
  clipContent: boolean

  // Variant properties defined at the set level
  variantProperties: VariantProperty[]

  // IDs of component variants in this set
  variantIds: string[]

  // Description for the component set
  description?: string

  // Default variant to use when creating instances
  defaultVariantId: string

  // Grid layout for organizing variants in the editor
  variantGrid: {
    columns: number
    spacing: number
  }
}

// ============================================
// STYLE TYPES (for reusable styles)
// ============================================

export interface SavedTextStyle {
  id: string
  name: string
  style: TextStyle
  createdAt: number
  updatedAt: number
}

export interface SavedColorStyle {
  id: string
  name: string
  fill: Fill
  createdAt: number
  updatedAt: number
}

export interface SavedEffectStyle {
  id: string
  name: string
  effects: Effect[]
  createdAt: number
  updatedAt: number
}

// Union type
export type Element =
  | RectangleElement
  | EllipseElement
  | LineElement
  | PolygonElement
  | StarElement
  | ArcElement
  | TextElement
  | FrameElement
  | ImageElement
  | GroupElement
  | PathElement
  | ComponentElement
  | InstanceElement
  | ComponentSetElement

// ============================================
// COMMENTS & ANNOTATIONS
// ============================================

export interface CommentReply {
  id: string
  authorId: string
  authorName: string
  authorAvatar?: string
  content: string
  createdAt: string
  updatedAt?: string
}

export interface Comment {
  id: string
  authorId: string
  authorName: string
  authorAvatar?: string
  content: string
  x: number  // Position on canvas
  y: number
  elementId?: string  // Optional: attached to element
  resolved: boolean
  createdAt: string
  updatedAt?: string
  replies: CommentReply[]
}

// ============================================
// DEFAULTS
// ============================================

export const DEFAULT_FILL: SolidFill = {
  type: 'solid',
  color: '#D9D9D9',
  opacity: 1,
}

export const DEFAULT_PATTERN_FILL: PatternFill = {
  type: 'pattern',
  patternType: 'stripes-diagonal',
  foregroundColor: '#000000',
  backgroundColor: '#FFFFFF',
  opacity: 1,
  scale: 1,
  rotation: 0,
  spacing: 10,
}

export const DEFAULT_STROKE: Stroke = {
  color: '#000000',
  width: 1,
  opacity: 1,
  align: 'center',
  cap: 'round',
  join: 'round',
}

export const DEFAULT_TEXT_STYLE: TextStyle = {
  fontFamily: 'Inter',
  fontSize: 16,
  fontWeight: 400,
  fontStyle: 'normal',
  lineHeight: 1.2,
  letterSpacing: 0,
  textAlign: 'left',
  verticalAlign: 'top',
  textDecoration: 'none',
  // Advanced text features
  textCase: 'none',
  paragraphSpacing: 0,
  paragraphIndent: 0,
  listType: 'none',
  listIndent: 20,
}

export const DEFAULT_CORNER_RADIUS: CornerRadius = {
  topLeft: 0,
  topRight: 0,
  bottomRight: 0,
  bottomLeft: 0,
  uniform: true,
}

export const DEFAULT_VARIANT_GRID = {
  columns: 4,
  spacing: 20,
}

export const DEFAULT_AUTO_LAYOUT_PADDING: AutoLayoutPadding = {
  top: 10,
  right: 10,
  bottom: 10,
  left: 10,
  uniform: true,
}

export const DEFAULT_AUTO_LAYOUT_SETTINGS: AutoLayoutSettings = {
  enabled: false,
  direction: 'horizontal',
  gap: 10,
  padding: DEFAULT_AUTO_LAYOUT_PADDING,
  primaryAxisAlignment: 'packed',
  counterAxisAlignment: 'start',
  wrap: false,
  stackingOrder: 'last-on-top',
}

export const DEFAULT_CHILD_LAYOUT_PROPS: ChildLayoutProps = {
  absolutePosition: false,
  resizeWidth: 'fixed',
  resizeHeight: 'fixed',
}

export const DEFAULT_CONSTRAINTS: LayoutConstraints = {
  horizontal: 'left',
  vertical: 'top',
}

export const DEFAULT_UNIFORM_GRID: UniformGrid = {
  id: '',
  type: 'grid',
  visible: true,
  color: '#FF0000',
  opacity: 0.1,
  size: 10,
}

export const DEFAULT_COLUMN_GRID: ColumnGrid = {
  id: '',
  type: 'columns',
  visible: true,
  color: '#FF0000',
  opacity: 0.1,
  count: 12,
  width: 'auto',
  gutter: 20,
  margin: 20,
  offset: 0,
  alignment: 'stretch',
}

export const DEFAULT_ROW_GRID: RowGrid = {
  id: '',
  type: 'rows',
  visible: true,
  color: '#0000FF',
  opacity: 0.1,
  count: 6,
  height: 'auto',
  gutter: 20,
  margin: 20,
  offset: 0,
  alignment: 'stretch',
}

// ============================================
// PROTOTYPE TYPES
// ============================================

// Triggers - when the interaction starts
export type TriggerType =
  | 'on-click'
  | 'on-hover'
  | 'on-press'
  | 'on-drag'
  | 'mouse-enter'
  | 'mouse-leave'
  | 'mouse-down'
  | 'mouse-up'
  | 'after-delay'

// Actions - what happens
export type ActionType =
  | 'navigate-to'
  | 'back'
  | 'open-link'
  | 'scroll-to'
  | 'open-overlay'
  | 'close-overlay'

// Transition types
export type TransitionType =
  | 'instant'
  | 'dissolve'
  | 'smart-animate'
  | 'move-in'
  | 'move-out'
  | 'push'
  | 'slide-in'
  | 'slide-out'

// Direction for move/push/slide transitions
export type TransitionDirection = 'left' | 'right' | 'top' | 'bottom'

// Easing types
export type EasingType =
  | 'linear'
  | 'ease-in'
  | 'ease-out'
  | 'ease-in-out'
  | 'custom-bezier'
  | 'custom-spring'

// Overlay positions
export type OverlayPosition =
  | 'manual'
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center-left'
  | 'center'
  | 'center-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'

// Scroll position
export type ScrollPosition = 'top' | 'center' | 'bottom'

// Animation settings
export interface AnimationSettings {
  duration: number  // milliseconds (1-10000)
  easing: EasingType
  // For custom bezier
  bezierPoints?: [number, number, number, number]  // [x1, y1, x2, y2]
  // For custom spring
  springSettings?: {
    stiffness: number
    damping: number
    mass: number
  }
}

// Overlay settings
export interface OverlaySettings {
  position: OverlayPosition
  manualPosition?: Point  // If position is 'manual'
  backgroundColor?: string  // Optional overlay background
  backgroundOpacity?: number
  closeOnClickOutside: boolean
}

// Navigate To action
export interface NavigateToAction {
  type: 'navigate-to'
  destinationId: string  // Frame ID
  transition: TransitionType
  direction?: TransitionDirection  // For directional transitions
  animation: AnimationSettings
}

// Back action
export interface BackAction {
  type: 'back'
  transition: TransitionType
  direction?: TransitionDirection
  animation: AnimationSettings
}

// Open Link action
export interface OpenLinkAction {
  type: 'open-link'
  url: string
  openInNewTab: boolean
}

// Scroll To action
export interface ScrollToAction {
  type: 'scroll-to'
  targetId: string  // Element ID to scroll to
  scrollPosition: ScrollPosition
  animation: AnimationSettings
}

// Open Overlay action
export interface OpenOverlayAction {
  type: 'open-overlay'
  overlayId: string  // Frame ID to show as overlay
  overlaySettings: OverlaySettings
  transition: TransitionType
  direction?: TransitionDirection
  animation: AnimationSettings
}

// Close Overlay action
export interface CloseOverlayAction {
  type: 'close-overlay'
  transition: TransitionType
  direction?: TransitionDirection
  animation: AnimationSettings
}

// Union type for all actions
export type Action =
  | NavigateToAction
  | BackAction
  | OpenLinkAction
  | ScrollToAction
  | OpenOverlayAction
  | CloseOverlayAction

// Trigger configuration
export interface TriggerConfig {
  type: TriggerType
  delay?: number  // For 'after-delay' trigger, in milliseconds
}

// Interaction - combines trigger and action
export interface Interaction {
  id: string
  trigger: TriggerConfig
  action: Action
}

// Prototype connection between elements/frames
export interface PrototypeConnection {
  id: string
  sourceId: string      // Element that triggers the interaction
  sourceNodeId?: string // Specific node on the element (for connection wire rendering)
  interactions: Interaction[]
}

// Present mode settings
export interface PresentSettings {
  startingFrameId: string
  showDeviceFrame: boolean
  deviceFrameType?: 'iphone' | 'android' | 'ipad' | 'desktop'
  backgroundColor: string
  showHotspotHints: boolean
}

// Default animation settings
export const DEFAULT_ANIMATION_SETTINGS: AnimationSettings = {
  duration: 300,
  easing: 'ease-out',
}

// Default overlay settings
export const DEFAULT_OVERLAY_SETTINGS: OverlaySettings = {
  position: 'center',
  backgroundColor: '#000000',
  backgroundOpacity: 0.5,
  closeOnClickOutside: true,
}
