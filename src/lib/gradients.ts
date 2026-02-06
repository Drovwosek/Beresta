import type { Element, LinearGradientFill, RadialGradientFill, AngularGradientFill, DiamondGradientFill, ImageFill, PatternFill, Effect } from '@/features/elements/types'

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

  // Angular gradient
  if (fill.type === 'angular-gradient') {
    return applyAngularGradient(element, fill)
  }

  // Diamond gradient
  if (fill.type === 'diamond-gradient') {
    return applyDiamondGradient(element, fill)
  }

  // Image fill - handled separately in renderers due to async image loading
  if (fill.type === 'image') {
    return {
      fillEnabled: false,  // Image fills handled by ImageFillRenderer wrapper
      _imageFill: fill,    // Pass the fill data for renderer to use
    }
  }

  // Pattern fill
  if (fill.type === 'pattern') {
    return applyPatternFill(element, fill)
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
 * Apply angular gradient to Konva shape
 * Creates a canvas with angular gradient and uses it as pattern
 */
function applyAngularGradient(element: Element, fill: AngularGradientFill): Record<string, any> {
  const { width, height } = element
  const canvas = createAngularGradientCanvas(fill, width, height)

  if (!canvas) {
    return { fillEnabled: false }
  }

  return {
    fillEnabled: true,
    fillPatternImage: canvas,
    fillPatternRepeat: 'no-repeat',
    fillPatternScaleX: 1,
    fillPatternScaleY: 1,
    opacity: element.opacity * fill.opacity,
  }
}

/**
 * Apply diamond gradient to Konva shape
 * Creates a canvas with diamond gradient and uses it as pattern
 */
function applyDiamondGradient(element: Element, fill: DiamondGradientFill): Record<string, any> {
  const { width, height } = element
  const canvas = createDiamondGradientCanvas(fill, width, height)

  if (!canvas) {
    return { fillEnabled: false }
  }

  return {
    fillEnabled: true,
    fillPatternImage: canvas,
    fillPatternRepeat: 'no-repeat',
    fillPatternScaleX: 1,
    fillPatternScaleY: 1,
    opacity: element.opacity * fill.opacity,
  }
}

/**
 * Apply pattern fill to Konva shape
 * Creates a canvas pattern and returns Konva fill props
 */
function applyPatternFill(element: Element, fill: PatternFill): Record<string, any> {
  const patternCanvas = createPatternCanvas(fill)

  if (!patternCanvas) {
    return { fillEnabled: false }
  }

  return {
    fillEnabled: true,
    fillPatternImage: patternCanvas,
    fillPatternRepeat: 'repeat',
    fillPatternScaleX: fill.scale,
    fillPatternScaleY: fill.scale,
    fillPatternRotation: fill.rotation,
    opacity: element.opacity * fill.opacity,
  }
}

/**
 * Create a canvas element with the pattern drawn on it
 */
function createPatternCanvas(fill: PatternFill): HTMLCanvasElement | null {
  const { patternType, foregroundColor, backgroundColor, spacing } = fill
  const size = Math.max(spacing * 2, 10)

  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  if (!ctx) return null

  // Fill background
  ctx.fillStyle = backgroundColor
  ctx.fillRect(0, 0, size, size)

  // Draw pattern
  ctx.strokeStyle = foregroundColor
  ctx.fillStyle = foregroundColor
  ctx.lineWidth = Math.max(1, spacing / 10)

  switch (patternType) {
    case 'stripes-horizontal':
      drawHorizontalStripes(ctx, size, spacing)
      break
    case 'stripes-vertical':
      drawVerticalStripes(ctx, size, spacing)
      break
    case 'stripes-diagonal':
      drawDiagonalStripes(ctx, size, spacing)
      break
    case 'dots':
      drawDots(ctx, size, spacing)
      break
    case 'grid':
      drawGrid(ctx, size, spacing)
      break
    case 'checkerboard':
      drawCheckerboard(ctx, size, spacing, foregroundColor)
      break
    case 'crosshatch':
      drawCrosshatch(ctx, size, spacing)
      break
    default:
      break
  }

  return canvas
}

function drawHorizontalStripes(ctx: CanvasRenderingContext2D, size: number, spacing: number) {
  const lineWidth = Math.max(1, spacing / 4)
  ctx.lineWidth = lineWidth
  for (let y = spacing / 2; y < size; y += spacing) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(size, y)
    ctx.stroke()
  }
}

function drawVerticalStripes(ctx: CanvasRenderingContext2D, size: number, spacing: number) {
  const lineWidth = Math.max(1, spacing / 4)
  ctx.lineWidth = lineWidth
  for (let x = spacing / 2; x < size; x += spacing) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, size)
    ctx.stroke()
  }
}

function drawDiagonalStripes(ctx: CanvasRenderingContext2D, size: number, spacing: number) {
  const lineWidth = Math.max(1, spacing / 4)
  ctx.lineWidth = lineWidth
  // Draw diagonal lines from bottom-left to top-right
  for (let i = -size; i < size * 2; i += spacing) {
    ctx.beginPath()
    ctx.moveTo(i, size)
    ctx.lineTo(i + size, 0)
    ctx.stroke()
  }
}

function drawDots(ctx: CanvasRenderingContext2D, size: number, spacing: number) {
  const radius = Math.max(1, spacing / 6)
  const halfSpacing = spacing / 2
  for (let x = halfSpacing; x < size; x += spacing) {
    for (let y = halfSpacing; y < size; y += spacing) {
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

function drawGrid(ctx: CanvasRenderingContext2D, size: number, spacing: number) {
  const lineWidth = Math.max(0.5, spacing / 10)
  ctx.lineWidth = lineWidth
  // Vertical lines
  for (let x = spacing / 2; x < size; x += spacing) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, size)
    ctx.stroke()
  }
  // Horizontal lines
  for (let y = spacing / 2; y < size; y += spacing) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(size, y)
    ctx.stroke()
  }
}

function drawCheckerboard(ctx: CanvasRenderingContext2D, size: number, spacing: number, foreground: string) {
  const cellSize = spacing
  ctx.fillStyle = foreground
  for (let x = 0; x < size; x += cellSize * 2) {
    for (let y = 0; y < size; y += cellSize * 2) {
      ctx.fillRect(x, y, cellSize, cellSize)
      ctx.fillRect(x + cellSize, y + cellSize, cellSize, cellSize)
    }
  }
}

function drawCrosshatch(ctx: CanvasRenderingContext2D, size: number, spacing: number) {
  const lineWidth = Math.max(0.5, spacing / 8)
  ctx.lineWidth = lineWidth
  // Diagonal lines in one direction
  for (let i = -size; i < size * 2; i += spacing) {
    ctx.beginPath()
    ctx.moveTo(i, size)
    ctx.lineTo(i + size, 0)
    ctx.stroke()
  }
  // Diagonal lines in the other direction
  for (let i = -size; i < size * 2; i += spacing) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i + size, size)
    ctx.stroke()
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
 * Create a canvas with angular gradient
 */
function createAngularGradientCanvas(fill: AngularGradientFill, width: number, height: number): HTMLCanvasElement | null {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  if (!ctx) return null

  // Center point
  const centerX = width * fill.centerX
  const centerY = height * fill.centerY

  // Create angular (conic) gradient
  // Note: conic gradient is available in modern browsers
  if (typeof ctx.createConicGradient === 'function') {
    const angleRad = (fill.angle * Math.PI) / 180
    const gradient = ctx.createConicGradient(angleRad, centerX, centerY)

    // Add color stops
    fill.stops.forEach((stop) => {
      gradient.addColorStop(stop.offset, hexToRgba(stop.color, stop.opacity))
    })

    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)
  } else {
    // Fallback: draw radial segments for older browsers
    const numSegments = 360
    const angleStep = (Math.PI * 2) / numSegments
    const maxRadius = Math.sqrt(width * width + height * height)

    for (let i = 0; i < numSegments; i++) {
      const angle = ((fill.angle + i * (360 / numSegments)) * Math.PI) / 180
      const progress = i / numSegments

      // Find color for this progress
      let color = fill.stops[0].color
      let opacity = fill.stops[0].opacity
      for (let j = 0; j < fill.stops.length - 1; j++) {
        const stop1 = fill.stops[j]
        const stop2 = fill.stops[j + 1]
        if (progress >= stop1.offset && progress <= stop2.offset) {
          const localProgress = (progress - stop1.offset) / (stop2.offset - stop1.offset)
          // Simple interpolation (could be improved)
          color = localProgress < 0.5 ? stop1.color : stop2.color
          opacity = stop1.opacity + (stop2.opacity - stop1.opacity) * localProgress
          break
        }
      }

      ctx.fillStyle = hexToRgba(color, opacity)
      ctx.beginPath()
      ctx.moveTo(centerX, centerY)
      ctx.arc(centerX, centerY, maxRadius, angle, angle + angleStep)
      ctx.closePath()
      ctx.fill()
    }
  }

  return canvas
}

/**
 * Create a canvas with diamond gradient
 */
function createDiamondGradientCanvas(fill: DiamondGradientFill, width: number, height: number): HTMLCanvasElement | null {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')

  if (!ctx) return null

  // Center point
  const centerX = width * fill.centerX
  const centerY = height * fill.centerY

  // Create image data for diamond gradient
  const imageData = ctx.createImageData(width, height)
  const data = imageData.data

  // Maximum distance from center (manhattan distance)
  const maxDist = Math.max(
    centerX + centerY,
    (width - centerX) + centerY,
    centerX + (height - centerY),
    (width - centerX) + (height - centerY)
  )

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Calculate manhattan distance (diamond shape)
      const dx = Math.abs(x - centerX)
      const dy = Math.abs(y - centerY)
      const dist = dx + dy
      const progress = Math.min(1, dist / maxDist)

      // Find color for this progress
      let r = 0, g = 0, b = 0, a = 1
      for (let i = 0; i < fill.stops.length - 1; i++) {
        const stop1 = fill.stops[i]
        const stop2 = fill.stops[i + 1]
        if (progress >= stop1.offset && progress <= stop2.offset) {
          const localProgress = (progress - stop1.offset) / (stop2.offset - stop1.offset)

          // Parse colors
          const color1 = hexToRgb(stop1.color)
          const color2 = hexToRgb(stop2.color)

          // Interpolate
          r = color1.r + (color2.r - color1.r) * localProgress
          g = color1.g + (color2.g - color1.g) * localProgress
          b = color1.b + (color2.b - color1.b) * localProgress
          a = stop1.opacity + (stop2.opacity - stop1.opacity) * localProgress
          break
        }
      }

      // Set pixel
      const idx = (y * width + x) * 4
      data[idx] = r
      data[idx + 1] = g
      data[idx + 2] = b
      data[idx + 3] = a * 255
    }
  }

  ctx.putImageData(imageData, 0, 0)
  return canvas
}

/**
 * Convert hex color to RGB object
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  hex = hex.replace('#', '')
  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)
  return { r, g, b }
}

/**
 * Apply effects to Konva shape
 * Extracts drop-shadow effects and converts to Konva shadow props
 */
export function applyEffectsToKonva(effects: Effect[]): Record<string, any> {
  // Find first drop-shadow effect (Konva only supports one shadow natively)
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

/**
 * Get all drop shadows from effects array
 * Returns array of drop shadow effects for multiple shadows rendering
 */
export function getDropShadows(effects: Effect[]) {
  return effects.filter((e) => e.type === 'drop-shadow') as Extract<Effect, { type: 'drop-shadow' }>[]
}

/**
 * Check if element has multiple drop shadows
 */
export function hasMultipleDropShadows(effects: Effect[]): boolean {
  return effects.filter((e) => e.type === 'drop-shadow').length > 1
}
