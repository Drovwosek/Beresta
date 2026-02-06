export type GlobalCompositeOperation =
  | 'source-over'
  | 'source-in'
  | 'source-out'
  | 'source-atop'
  | 'destination-over'
  | 'destination-in'
  | 'destination-out'
  | 'destination-atop'
  | 'lighter'
  | 'copy'
  | 'xor'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten'
  | 'color-dodge'
  | 'color-burn'
  | 'hard-light'
  | 'soft-light'
  | 'difference'
  | 'exclusion'
  | 'hue'
  | 'saturation'
  | 'color'
  | 'luminosity'

export const BLEND_MODE_MAP: Record<string, GlobalCompositeOperation> = {
  // Normal
  normal: 'source-over',

  // Darken Modes
  darken: 'darken',
  multiply: 'multiply',
  'color-burn': 'color-burn',

  // Lighten Modes
  lighten: 'lighten',
  screen: 'screen',
  'color-dodge': 'color-dodge',
  add: 'lighter', // Linear Dodge (Add)

  // Contrast Modes
  overlay: 'overlay',
  'soft-light': 'soft-light',
  'hard-light': 'hard-light',

  // Inversion Modes
  difference: 'difference',
  exclusion: 'exclusion',

  // Component Modes
  hue: 'hue',
  saturation: 'saturation',
  color: 'color',
  luminosity: 'luminosity',
}

export function getGlobalCompositeOperation(blendMode: string): GlobalCompositeOperation {
  return BLEND_MODE_MAP[blendMode] || 'source-over'
}
