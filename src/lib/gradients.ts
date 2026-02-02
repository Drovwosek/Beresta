import type { Element, LinearGradientFill, RadialGradientFill, ImageFill, Effect } from '@/features/elements/types'

/**
 * Apply fill to Konva shape
 * Converts Fill types to Konva-compatible props
 */
export function applyFillToKonva(element: Element): Record<string, any> {
  const fill = element.fills[0]

  if (!fill) {
    return {
      fillEnabled: false,
    }
  }

  // Solid fill
  if (fill.type === 'solid') {
    return {
      fill: fill.color,
      fillEnabled: true,
      opacity: element.opacity * fill.opacity,
    }
  }

  // Linear gradient
  if (fill.type === 'linear-gradient') {
    return applyLinearGradient(element, fill)
  }

  // Radial gradient
  if (fill.type === 'radial-gradient') {
    return applyRadialGradient(element, fill)
  }

  // Image fill - handled separately in renderers due to async image loading
  if (fill.type === 'image') {
    return {
      fillEnabled: false,  // Image fills handled by ImageFillRenderer wrapper
      _imageFill: fill,    // Pass the fill data for renderer to use
    }
  }

  return { fillEnabled: false }
}

/**
 * Get image fill from element if present
 */
export function getImageFill(element: Element): ImageFill | null {
  const fill = element.fills.find((f) => f.type === 'image')
  return fill as ImageFill | null
}

/**
 * Apply linear gradient to Konva shape
 */
function applyLinearGradient(element: Element, fill: LinearGradientFill): Record<string, any> {
  const { width, height } = element
  const angleRad = (fill.angle * Math.PI) / 180

  // Calculate gradient start and end points based on angle
  // Angle 0° = right, 90° = bottom, 180° = left, 270° = top
  const centerX = width / 2
  const centerY = height / 2

  // Calculate the length of the diagonal to ensure gradient covers the entire shape
  const diagonalLength = Math.sqrt(width * width + height * height) / 2

  // Calculate start and end points
  const startX = centerX - diagonalLength * Math.cos(angleRad)
  const startY = centerY - diagonalLength * Math.sin(angleRad)
  const endX = centerX + diagonalLength * Math.cos(angleRad)
  const endY = centerY + diagonalLength * Math.sin(angleRad)

  // Build color stops array (alternating offset and color)
  const colorStops: (number | string)[] = []
  fill.stops.forEach((stop) => {
    colorStops.push(stop.offset)
    colorStops.push(
      // Convert color with opacity
      hexToRgba(stop.color, stop.opacity)
    )
  })

  return {
    fillEnabled: true,
    fillLinearGradientStartPoint: { x: startX, y: startY },
    fillLinearGradientEndPoint: { x: endX, y: endY },
    fillLinearGradientColorStops: colorStops,
    opacity: element.opacity * fill.opacity,
  }
}

/**
 * Apply radial gradient to Konva shape
 */
function applyRadialGradient(element: Element, fill: RadialGradientFill): Record<string, any> {
  const { width, height } = element

  // Calculate center point (normalized 0-1 to actual coordinates)
  const centerX = width * fill.centerX
  const centerY = height * fill.centerY
  const radius = Math.max(width, height) * fill.radius

  // Build color stops array (alternating offset and color)
  const colorStops: (number | string)[] = []
  fill.stops.forEach((stop) => {
    colorStops.push(stop.offset)
    colorStops.push(
      // Convert color with opacity
      hexToRgba(stop.color, stop.opacity)
    )
  })

  return {
    fillEnabled: true,
    fillRadialGradientStartPoint: { x: centerX, y: centerY },
    fillRadialGradientEndPoint: { x: centerX, y: centerY },
    fillRadialGradientStartRadius: 0,
    fillRadialGradientEndRadius: radius,
    fillRadialGradientColorStops: colorStops,
    opacity: element.opacity * fill.opacity,
  }
}

/**
 * Convert hex color to rgba string with opacity
 */
function hexToRgba(hex: string, opacity: number): string {
  // Remove # if present
  hex = hex.replace('#', '')

  // Parse RGB values
  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)

  return `rgba(${r}, ${g}, ${b}, ${opacity})`
}

/**
 * Create default gradient stops
 */
export function createDefaultGradientStops() {
  return [
    { offset: 0, color: '#000000', opacity: 1 },
    { offset: 1, color: '#FFFFFF', opacity: 1 },
  ]
}

/**
 * Apply effects to Konva shape
 * Extracts drop-shadow effects and converts to Konva shadow props
 */
export function applyEffectsToKonva(effects: Effect[]): Record<string, any> {
  // Find first drop-shadow effect (Konva only supports one shadow)
  const dropShadow = effects.find((e) => e.type === 'drop-shadow')

  if (!dropShadow || dropShadow.type !== 'drop-shadow') {
    return {
      shadowEnabled: false,
    }
  }

  return {
    shadowEnabled: true,
    shadowOffsetX: dropShadow.offsetX,
    shadowOffsetY: dropShadow.offsetY,
    shadowBlur: dropShadow.blur,
    shadowColor: dropShadow.color,
    shadowOpacity: dropShadow.opacity,
  }
}
