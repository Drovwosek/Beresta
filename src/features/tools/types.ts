export type ToolType =
  | 'select'
  | 'hand'
  | 'rectangle'
  | 'ellipse'
  | 'line'
  | 'polygon'
  | 'text'
  | 'frame'
  | 'comment'

export interface DrawingState {
  isDrawing: boolean
  startPoint: { x: number; y: number } | null
  currentPoint: { x: number; y: number } | null
}
