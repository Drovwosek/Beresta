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

export type FillType = 'solid' | 'linear-gradient' | 'radial-gradient'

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

export type Fill = SolidFill | LinearGradientFill | RadialGradientFill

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

export type EffectType = 'drop-shadow' | 'inner-shadow' | 'layer-blur'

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

export type Effect = DropShadowEffect | InnerShadowEffect | LayerBlurEffect

// ============================================
// TEXT TYPES
// ============================================

export type TextAlign = 'left' | 'center' | 'right' | 'justify'
export type TextVerticalAlign = 'top' | 'middle' | 'bottom'
export type FontWeight = 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900
export type FontStyle = 'normal' | 'italic'
export type TextDecoration = 'none' | 'underline' | 'line-through'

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

export interface FrameElement extends BaseElement {
  type: 'frame'
  cornerRadius: CornerRadius
  clipContent: boolean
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

// ============================================
// DEFAULTS
// ============================================

export const DEFAULT_FILL: SolidFill = {
  type: 'solid',
  color: '#D9D9D9',
  opacity: 1,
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
}

export const DEFAULT_CORNER_RADIUS: CornerRadius = {
  topLeft: 0,
  topRight: 0,
  bottomRight: 0,
  bottomLeft: 0,
  uniform: true,
}
