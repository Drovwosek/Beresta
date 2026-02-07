export type VariableType = 'color' | 'number' | 'string'

export interface BaseVariable {
  id: string
  name: string
  type: VariableType
  description?: string
  group?: string
}

export interface ColorVariable extends BaseVariable {
  type: 'color'
  value: string // hex color
}

export interface NumberVariable extends BaseVariable {
  type: 'number'
  value: number
  unit?: 'px' | 'rem' | '%'
}

export interface StringVariable extends BaseVariable {
  type: 'string'
  value: string
}

export type Variable = ColorVariable | NumberVariable | StringVariable

export interface VariableBinding {
  variableId: string
  property: string // e.g. 'fills[0].color', 'strokes[0].color', 'width', 'height', 'opacity'
}
