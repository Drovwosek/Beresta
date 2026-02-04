import type { SliceCreator, LayoutActions, FrameElement, AutoLayoutSettings, ChildLayoutProps, LayoutConstraints, LayoutGrid, LayoutGridType } from './types'
import { generateId } from '@/lib/utils'
import { DEFAULT_AUTO_LAYOUT_SETTINGS, DEFAULT_CONSTRAINTS, DEFAULT_UNIFORM_GRID, DEFAULT_COLUMN_GRID, DEFAULT_ROW_GRID } from '@/features/elements/types'

export const createLayoutSlice: SliceCreator<LayoutActions> = (set, get) => ({
  enableAutoLayout: (frameId: string) => {
    const frame = get().elements[frameId] as FrameElement
    if (!frame || frame.type !== 'frame') return

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      const f = state.elements[frameId] as FrameElement
      f.autoLayout = {
        ...DEFAULT_AUTO_LAYOUT_SETTINGS,
        enabled: true,
      }
      f.updatedAt = Date.now()
    })
  },

  disableAutoLayout: (frameId: string) => {
    const frame = get().elements[frameId] as FrameElement
    if (!frame || frame.type !== 'frame' || !frame.autoLayout) return

    set((state) => {
      const f = state.elements[frameId] as FrameElement
      if (f.autoLayout) {
        f.autoLayout.enabled = false
      }
      f.updatedAt = Date.now()
    })
  },

  updateAutoLayoutSettings: (frameId: string, settings: Partial<AutoLayoutSettings>) => {
    const frame = get().elements[frameId] as FrameElement
    if (!frame || frame.type !== 'frame') return

    set((state) => {
      const f = state.elements[frameId] as FrameElement
      if (!f.autoLayout) {
        f.autoLayout = { ...DEFAULT_AUTO_LAYOUT_SETTINGS }
      }
      Object.assign(f.autoLayout, settings)
      f.updatedAt = Date.now()
    })
  },

  setChildLayoutProps: (elementId: string, props: Partial<ChildLayoutProps>) => {
    const element = get().elements[elementId]
    if (!element) return

    set((state) => {
      const el = state.elements[elementId]
      if (!el.layoutProps) {
        el.layoutProps = {
          absolutePosition: false,
          resizeWidth: 'fixed',
          resizeHeight: 'fixed',
        }
      }
      Object.assign(el.layoutProps, props)
      el.updatedAt = Date.now()
    })
  },

  toggleAbsolutePosition: (elementId: string) => {
    const element = get().elements[elementId]
    if (!element) return

    set((state) => {
      const el = state.elements[elementId]
      if (!el.layoutProps) {
        el.layoutProps = {
          absolutePosition: true,
          resizeWidth: 'fixed',
          resizeHeight: 'fixed',
        }
      } else {
        el.layoutProps.absolutePosition = !el.layoutProps.absolutePosition
      }
      el.updatedAt = Date.now()
    })
  },

  updateConstraints: (elementId: string, constraints: Partial<LayoutConstraints>) => {
    const element = get().elements[elementId]
    if (!element) return

    set((state) => {
      const el = state.elements[elementId]
      if (!el.constraints) {
        el.constraints = { ...DEFAULT_CONSTRAINTS }
      }
      Object.assign(el.constraints, constraints)
      el.updatedAt = Date.now()
    })
  },

  applyConstraintsOnResize: (frameId: string, newWidth: number, newHeight: number) => {
    const frame = get().elements[frameId]
    if (!frame || (frame.type !== 'frame' && frame.type !== 'component')) return

    const oldWidth = frame.width
    const oldHeight = frame.height

    if (oldWidth === newWidth && oldHeight === newHeight) return

    set((state) => {
      const children = Object.values(state.elements).filter(
        (el) => el.parentId === frameId
      )

      children.forEach((child) => {
        const constraints = child.constraints || DEFAULT_CONSTRAINTS

        switch (constraints.horizontal) {
          case 'left':
            break
          case 'right':
            child.x = child.x + (newWidth - oldWidth)
            break
          case 'left-right':
            child.width = child.width + (newWidth - oldWidth)
            break
          case 'center':
            child.x = child.x + (newWidth - oldWidth) / 2
            break
          case 'scale':
            const scaleX = newWidth / oldWidth
            child.x = child.x * scaleX
            child.width = child.width * scaleX
            break
        }

        switch (constraints.vertical) {
          case 'top':
            break
          case 'bottom':
            child.y = child.y + (newHeight - oldHeight)
            break
          case 'top-bottom':
            child.height = child.height + (newHeight - oldHeight)
            break
          case 'center':
            child.y = child.y + (newHeight - oldHeight) / 2
            break
          case 'scale':
            const scaleY = newHeight / oldHeight
            child.y = child.y * scaleY
            child.height = child.height * scaleY
            break
        }

        child.updatedAt = Date.now()
      })
    })
  },

  addLayoutGrid: (frameId: string, gridType: LayoutGridType) => {
    const frame = get().elements[frameId] as FrameElement
    if (!frame || frame.type !== 'frame') return null

    const gridId = generateId()

    let newGrid: LayoutGrid
    switch (gridType) {
      case 'grid':
        newGrid = { ...DEFAULT_UNIFORM_GRID, id: gridId }
        break
      case 'columns':
        newGrid = { ...DEFAULT_COLUMN_GRID, id: gridId }
        break
      case 'rows':
        newGrid = { ...DEFAULT_ROW_GRID, id: gridId }
        break
      default:
        return null
    }

    set((state) => {
      const f = state.elements[frameId] as FrameElement
      if (!f.layoutGrids) {
        f.layoutGrids = []
      }
      f.layoutGrids.push(newGrid)
      f.updatedAt = Date.now()
    })

    return gridId
  },

  updateLayoutGrid: (frameId: string, gridId: string, updates: Partial<LayoutGrid>) => {
    const frame = get().elements[frameId] as FrameElement
    if (!frame || frame.type !== 'frame' || !frame.layoutGrids) return

    set((state) => {
      const f = state.elements[frameId] as FrameElement
      if (f.layoutGrids) {
        const gridIndex = f.layoutGrids.findIndex((g) => g.id === gridId)
        if (gridIndex !== -1) {
          Object.assign(f.layoutGrids[gridIndex], updates)
        }
      }
      f.updatedAt = Date.now()
    })
  },

  removeLayoutGrid: (frameId: string, gridId: string) => {
    const frame = get().elements[frameId] as FrameElement
    if (!frame || frame.type !== 'frame' || !frame.layoutGrids) return

    set((state) => {
      const f = state.elements[frameId] as FrameElement
      if (f.layoutGrids) {
        f.layoutGrids = f.layoutGrids.filter((g) => g.id !== gridId)
      }
      f.updatedAt = Date.now()
    })
  },

  toggleLayoutGridVisibility: (frameId: string, gridId: string) => {
    const frame = get().elements[frameId] as FrameElement
    if (!frame || frame.type !== 'frame' || !frame.layoutGrids) return

    set((state) => {
      const f = state.elements[frameId] as FrameElement
      if (f.layoutGrids) {
        const grid = f.layoutGrids.find((g) => g.id === gridId)
        if (grid) {
          grid.visible = !grid.visible
        }
      }
      f.updatedAt = Date.now()
    })
  },
})
