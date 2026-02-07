import type { Element, Fill, Stroke, Effect, TextStyle, CornerRadius } from '@/features/elements/types'

export function generateCSS(element: Element): string {
  const props: string[] = []

  // Layout
  props.push(`width: ${Math.round(element.width)}px`)
  props.push(`height: ${Math.round(element.height)}px`)

  if (element.x !== 0 || element.y !== 0) {
    props.push(`position: absolute`)
    props.push(`left: ${Math.round(element.x)}px`)
    props.push(`top: ${Math.round(element.y)}px`)
  }

  // Opacity
  if (element.opacity < 1) {
    props.push(`opacity: ${element.opacity}`)
  }

  // Blend mode
  if (element.blendMode !== 'normal') {
    props.push(`mix-blend-mode: ${element.blendMode}`)
  }

  // Rotation + Scale
  const transforms: string[] = []
  if (element.rotation !== 0) {
    transforms.push(`rotate(${element.rotation}deg)`)
  }
  if (element.scaleX !== 1 || element.scaleY !== 1) {
    if (element.scaleX === element.scaleY) {
      transforms.push(`scale(${element.scaleX})`)
    } else {
      transforms.push(`scaleX(${element.scaleX})`)
      transforms.push(`scaleY(${element.scaleY})`)
    }
  }
  if (transforms.length > 0) {
    props.push(`transform: ${transforms.join(' ')}`)
  }

  // Corner radius
  if ('cornerRadius' in element) {
    const cr = element.cornerRadius as CornerRadius
    if (cr.uniform && cr.topLeft > 0) {
      props.push(`border-radius: ${cr.topLeft}px`)
    } else if (!cr.uniform) {
      const values = [cr.topLeft, cr.topRight, cr.bottomRight, cr.bottomLeft]
      if (values.some((v) => v > 0)) {
        props.push(`border-radius: ${values.map((v) => `${v}px`).join(' ')}`)
      }
    }
  }

  // Ellipse = 50% border-radius
  if (element.type === 'ellipse') {
    props.push(`border-radius: 50%`)
  }

  // Fills -> background
  const bgValue = generateBackground(element.fills)
  if (bgValue) {
    props.push(`background: ${bgValue}`)
  }

  // Strokes -> border
  if (element.strokes.length > 0) {
    const stroke = element.strokes[0]
    const borderCSS = generateBorder(stroke)
    if (borderCSS) {
      props.push(borderCSS)
    }
  }

  // Effects -> box-shadow, filter
  const effectsCSS = generateEffects(element.effects)
  for (const e of effectsCSS) {
    props.push(e)
  }

  // Frame clip
  if (element.type === 'frame' && element.clipContent) {
    props.push(`overflow: hidden`)
  }

  // Text styles
  if (element.type === 'text') {
    const textCSS = generateTextCSS(element.textStyle)
    props.push(...textCSS)
  }

  // Auto Layout -> flexbox
  if (element.type === 'frame' && element.autoLayout) {
    const al = element.autoLayout
    props.push(`display: flex`)
    props.push(`flex-direction: ${al.direction === 'horizontal' ? 'row' : 'column'}`)
    if (al.gap > 0) {
      props.push(`gap: ${al.gap}px`)
    }

    // Padding
    const p = al.padding
    if (p.uniform && p.top > 0) {
      props.push(`padding: ${p.top}px`)
    } else if (p.top > 0 || p.right > 0 || p.bottom > 0 || p.left > 0) {
      props.push(`padding: ${p.top}px ${p.right}px ${p.bottom}px ${p.left}px`)
    }

    // Alignment
    const justifyMap: Record<string, string> = {
      packed: 'flex-start',
      'space-between': 'space-between',
      'space-around': 'space-around',
    }
    if (al.primaryAxisAlignment && al.primaryAxisAlignment !== 'packed') {
      props.push(`justify-content: ${justifyMap[al.primaryAxisAlignment] || al.primaryAxisAlignment}`)
    }

    const alignItemsMap: Record<string, string> = {
      start: 'flex-start',
      center: 'center',
      end: 'flex-end',
    }
    if (al.counterAxisAlignment && al.counterAxisAlignment !== 'start') {
      props.push(`align-items: ${alignItemsMap[al.counterAxisAlignment] || al.counterAxisAlignment}`)
    }

    if (al.wrap) {
      props.push(`flex-wrap: wrap`)
    }
  }

  return formatCSS(element.name || element.type, props)
}

function generateBackground(fills: Fill[]): string | null {
  if (fills.length === 0) return null

  const backgrounds: string[] = []

  for (const fill of fills.slice().reverse()) {
    switch (fill.type) {
      case 'solid': {
        const opacity = fill.opacity < 1 ? hexToRGBA(fill.color, fill.opacity) : fill.color
        backgrounds.push(opacity)
        break
      }
      case 'linear-gradient': {
        const stops = fill.stops.map((s) => {
          const color = s.opacity < 1 ? hexToRGBA(s.color, s.opacity) : s.color
          return `${color} ${Math.round(s.offset * 100)}%`
        })
        backgrounds.push(`linear-gradient(${fill.angle}deg, ${stops.join(', ')})`)
        break
      }
      case 'radial-gradient': {
        const stops = fill.stops.map((s) => {
          const color = s.opacity < 1 ? hexToRGBA(s.color, s.opacity) : s.color
          return `${color} ${Math.round(s.offset * 100)}%`
        })
        const cx = Math.round(fill.centerX * 100)
        const cy = Math.round(fill.centerY * 100)
        backgrounds.push(`radial-gradient(circle at ${cx}% ${cy}%, ${stops.join(', ')})`)
        break
      }
      case 'angular-gradient': {
        const stops = fill.stops.map((s) => {
          const color = s.opacity < 1 ? hexToRGBA(s.color, s.opacity) : s.color
          return `${color} ${Math.round(s.offset * 100)}%`
        })
        backgrounds.push(`conic-gradient(from ${fill.angle}deg, ${stops.join(', ')})`)
        break
      }
    }
  }

  if (backgrounds.length === 0) return null
  if (backgrounds.length === 1) return backgrounds[0]
  return backgrounds.join(', ')
}

function generateBorder(stroke: Stroke): string | null {
  if (stroke.width <= 0) return null

  const color = stroke.opacity < 1 ? hexToRGBA(stroke.color, stroke.opacity) : stroke.color
  const style = stroke.dash && stroke.dash.length > 0 ? 'dashed' : 'solid'
  return `border: ${stroke.width}px ${style} ${color}`
}

function generateEffects(effects: Effect[]): string[] {
  const result: string[] = []
  const shadows: string[] = []
  let blurAmount = 0
  let backdropBlur = 0

  for (const effect of effects) {
    switch (effect.type) {
      case 'drop-shadow': {
        const color = hexToRGBA(effect.color, effect.opacity)
        shadows.push(`${effect.offsetX}px ${effect.offsetY}px ${effect.blur}px ${color}`)
        break
      }
      case 'inner-shadow': {
        const color = hexToRGBA(effect.color, effect.opacity)
        shadows.push(`inset ${effect.offsetX}px ${effect.offsetY}px ${effect.blur}px ${color}`)
        break
      }
      case 'layer-blur':
        blurAmount = Math.max(blurAmount, effect.blur)
        break
      case 'background-blur':
        backdropBlur = Math.max(backdropBlur, effect.blur)
        break
    }
  }

  if (shadows.length > 0) {
    result.push(`box-shadow: ${shadows.join(', ')}`)
  }

  if (blurAmount > 0) {
    result.push(`filter: blur(${blurAmount}px)`)
  }

  if (backdropBlur > 0) {
    result.push(`backdrop-filter: blur(${backdropBlur}px)`)
  }

  return result
}

function generateTextCSS(style: TextStyle): string[] {
  const props: string[] = []

  props.push(`font-family: '${style.fontFamily}', sans-serif`)
  props.push(`font-size: ${style.fontSize}px`)

  if (style.fontWeight !== 400) {
    props.push(`font-weight: ${style.fontWeight}`)
  }

  if (style.fontStyle !== 'normal') {
    props.push(`font-style: ${style.fontStyle}`)
  }

  if (style.lineHeight !== 1) {
    props.push(`line-height: ${style.lineHeight}`)
  }

  if (style.letterSpacing !== 0) {
    props.push(`letter-spacing: ${style.letterSpacing}px`)
  }

  if (style.textAlign !== 'left') {
    props.push(`text-align: ${style.textAlign}`)
  }

  const decorations: string[] = []
  if (style.textDecoration === 'underline') decorations.push('underline')
  if (style.textDecoration === 'line-through') decorations.push('line-through')
  if (decorations.length > 0) {
    props.push(`text-decoration: ${decorations.join(' ')}`)
  }

  if (style.textCase === 'uppercase') {
    props.push(`text-transform: uppercase`)
  } else if (style.textCase === 'lowercase') {
    props.push(`text-transform: lowercase`)
  } else if (style.textCase === 'capitalize') {
    props.push(`text-transform: capitalize`)
  }

  return props
}

function hexToRGBA(hex: string, opacity: number): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r}, ${g}, ${b}, ${opacity})`
}

function formatCSS(name: string, props: string[]): string {
  const className = name
    .replace(/\s+/g, '-')
    .replace(/[^a-zA-Z0-9-_]/g, '')
    .toLowerCase()

  const lines = props.map((p) => `  ${p};`)
  return `.${className || 'element'} {\n${lines.join('\n')}\n}`
}
