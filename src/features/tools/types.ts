export type ToolType =
  | 'select'
  | 'hand'
  | 'rectangle'
  | 'ellipse'
  | 'line'
  | 'polygon'
  | 'star'
  | 'arc'
  | 'text'
  | 'frame'
  | 'comment'
  | 'pen'
  | 'bend'

export interface DrawingState {
  isDrawing: boolean
  startPoint: { x: number; y: number } | null
  currentPoint: { x: number; y: number } | null
}
