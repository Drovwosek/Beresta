import type { SliceCreator, StylesState, StylesActions, TextStyle, Fill, Effect, SavedTextStyle, SavedColorStyle, SavedEffectStyle } from './types'
import { generateId } from '@/lib/utils'

export const initialStylesState: StylesState = {
  textStyles: {},
  colorStyles: {},
  effectStyles: {},
}

// Clipboard for copy/paste styles
let styleClipboard: { fills: Fill[]; strokes: any[]; effects: Effect[] } | null = null

export const createStylesSlice: SliceCreator<StylesActions> = (set, get) => ({
  createTextStyle: (name: string, style: TextStyle) => {
    const id = generateId()
    const now = Date.now()

    set((state) => {
      state.textStyles[id] = {
        id,
        name,
        style,
        createdAt: now,
        updatedAt: now,
      }
    })

    return id
  },

  updateTextStyle: (id: string, updates: Partial<SavedTextStyle>) => {
    set((state) => {
      if (state.textStyles[id]) {
        Object.assign(state.textStyles[id], {
          ...updates,
          updatedAt: Date.now(),
        })
      }
    })
  },

  deleteTextStyle: (id: string) => {
    set((state) => {
      delete state.textStyles[id]
    })
  },

  applyTextStyle: (elementId: string, styleId: string) => {
    const element = get().elements[elementId]
    const style = get().textStyles[styleId]
    if (!element || !style || element.type !== 'text') return

    set((state) => {
      const el = state.elements[elementId]
      if (el.type === 'text') {
        el.textStyle = { ...style.style }
        el.updatedAt = Date.now()
      }
    })

    get().pushHistory()
  },

  createColorStyle: (name: string, fill: Fill) => {
    const id = generateId()
    const now = Date.now()

    set((state) => {
      state.colorStyles[id] = {
        id,
        name,
        fill,
        createdAt: now,
        updatedAt: now,
      }
    })

    return id
  },

  updateColorStyle: (id: string, updates: Partial<SavedColorStyle>) => {
    set((state) => {
      if (state.colorStyles[id]) {
        Object.assign(state.colorStyles[id], {
          ...updates,
          updatedAt: Date.now(),
        })
      }
    })
  },

  deleteColorStyle: (id: string) => {
    set((state) => {
      delete state.colorStyles[id]
    })
  },

  applyColorStyle: (elementId: string, styleId: string) => {
    const element = get().elements[elementId]
    const style = get().colorStyles[styleId]
    if (!element || !style) return

    set((state) => {
      const el = state.elements[elementId]
      el.fills = [{ ...style.fill }]
      el.updatedAt = Date.now()
    })

    get().pushHistory()
  },

  createEffectStyle: (name: string, effects: Effect[]) => {
    const id = generateId()
    const now = Date.now()

    set((state) => {
      state.effectStyles[id] = {
        id,
        name,
        effects,
        createdAt: now,
        updatedAt: now,
      }
    })

    return id
  },

  updateEffectStyle: (id: string, updates: Partial<SavedEffectStyle>) => {
    set((state) => {
      if (state.effectStyles[id]) {
        Object.assign(state.effectStyles[id], {
          ...updates,
          updatedAt: Date.now(),
        })
      }
    })
  },

  deleteEffectStyle: (id: string) => {
    set((state) => {
      delete state.effectStyles[id]
    })
  },

  applyEffectStyle: (elementId: string, styleId: string) => {
    const element = get().elements[elementId]
    const style = get().effectStyles[styleId]
    if (!element || !style) return

    set((state) => {
      const el = state.elements[elementId]
      el.effects = [...style.effects]
      el.updatedAt = Date.now()
    })

    get().pushHistory()
  },

  copyStyles: (elementId: string) => {
    const element = get().elements[elementId]
    if (!element) return

    styleClipboard = {
      fills: JSON.parse(JSON.stringify(element.fills)),
      strokes: JSON.parse(JSON.stringify(element.strokes)),
      effects: JSON.parse(JSON.stringify(element.effects)),
    }
  },

  pasteStyles: (elementIds: string[]) => {
    if (!styleClipboard) return

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      elementIds.forEach((id) => {
        const el = state.elements[id]
        if (el) {
          el.fills = JSON.parse(JSON.stringify(styleClipboard!.fills))
          el.strokes = JSON.parse(JSON.stringify(styleClipboard!.strokes))
          el.effects = JSON.parse(JSON.stringify(styleClipboard!.effects))
          el.updatedAt = Date.now()
        }
      })
    })
  },
})
