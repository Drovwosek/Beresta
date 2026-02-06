import type { SliceCreator, AlignmentActions } from './types'
import { generateId } from '@/lib/utils'

export const createAlignmentSlice: SliceCreator<AlignmentActions> = (set, get) => ({
  alignLeft: () => {
    const { selectedIds, elements } = get()
    if (selectedIds.length < 2) return

    const minX = Math.min(...selectedIds.map((id) => elements[id].x))

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      selectedIds.forEach((id) => {
        if (state.elements[id]) {
          state.elements[id].x = minX
        }
      })
    })
  },

  alignRight: () => {
    const { selectedIds, elements } = get()
    if (selectedIds.length < 2) return

    const maxRight = Math.max(...selectedIds.map((id) => elements[id].x + elements[id].width))

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      selectedIds.forEach((id) => {
        if (state.elements[id]) {
          state.elements[id].x = maxRight - state.elements[id].width
        }
      })
    })
  },

  alignCenter: () => {
    const { selectedIds, elements } = get()
    if (selectedIds.length < 2) return

    const centers = selectedIds.map((id) => elements[id].x + elements[id].width / 2)
    const avgCenter = centers.reduce((a, b) => a + b, 0) / centers.length

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      selectedIds.forEach((id) => {
        if (state.elements[id]) {
          state.elements[id].x = avgCenter - state.elements[id].width / 2
        }
      })
    })
  },

  alignTop: () => {
    const { selectedIds, elements } = get()
    if (selectedIds.length < 2) return

    const minY = Math.min(...selectedIds.map((id) => elements[id].y))

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      selectedIds.forEach((id) => {
        if (state.elements[id]) {
          state.elements[id].y = minY
        }
      })
    })
  },

  alignBottom: () => {
    const { selectedIds, elements } = get()
    if (selectedIds.length < 2) return

    const maxBottom = Math.max(...selectedIds.map((id) => elements[id].y + elements[id].height))

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      selectedIds.forEach((id) => {
        if (state.elements[id]) {
          state.elements[id].y = maxBottom - state.elements[id].height
        }
      })
    })
  },

  alignMiddle: () => {
    const { selectedIds, elements } = get()
    if (selectedIds.length < 2) return

    const centers = selectedIds.map((id) => elements[id].y + elements[id].height / 2)
    const avgCenter = centers.reduce((a, b) => a + b, 0) / centers.length

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      selectedIds.forEach((id) => {
        if (state.elements[id]) {
          state.elements[id].y = avgCenter - state.elements[id].height / 2
        }
      })
    })
  },

  distributeHorizontal: () => {
    const { selectedIds, elements } = get()
    if (selectedIds.length < 3) return

    const sorted = [...selectedIds].sort((a, b) => elements[a].x - elements[b].x)
    const leftmost = elements[sorted[0]].x
    const rightmost = elements[sorted[sorted.length - 1]].x + elements[sorted[sorted.length - 1]].width
    const totalWidth = sorted.reduce((sum, id) => sum + elements[id].width, 0)
    const availableSpace = rightmost - leftmost - totalWidth
    const spacing = availableSpace / (sorted.length - 1)

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      let currentX = leftmost
      sorted.forEach((id, index) => {
        if (index === 0 || index === sorted.length - 1) {
          currentX += state.elements[id].width + spacing
        } else {
          state.elements[id].x = currentX
          currentX += state.elements[id].width + spacing
        }
      })
    })
  },

  distributeVertical: () => {
    const { selectedIds, elements } = get()
    if (selectedIds.length < 3) return

    const sorted = [...selectedIds].sort((a, b) => elements[a].y - elements[b].y)
    const topmost = elements[sorted[0]].y
    const bottommost = elements[sorted[sorted.length - 1]].y + elements[sorted[sorted.length - 1]].height
    const totalHeight = sorted.reduce((sum, id) => sum + elements[id].height, 0)
    const availableSpace = bottommost - topmost - totalHeight
    const spacing = availableSpace / (sorted.length - 1)

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      let currentY = topmost
      sorted.forEach((id, index) => {
        if (index === 0 || index === sorted.length - 1) {
          currentY += state.elements[id].height + spacing
        } else {
          state.elements[id].y = currentY
          currentY += state.elements[id].height + spacing
        }
      })
    })
  },

  groupSelected: () => {
    const { selectedIds, elements } = get()
    if (selectedIds.length < 2) return

    const bounds = selectedIds.reduce(
      (acc, id) => {
        const el = elements[id]
        return {
          minX: Math.min(acc.minX, el.x),
          minY: Math.min(acc.minY, el.y),
          maxX: Math.max(acc.maxX, el.x + el.width),
          maxY: Math.max(acc.maxY, el.y + el.height),
        }
      },
      { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }
    )

    const groupWidth = bounds.maxX - bounds.minX
    const groupHeight = bounds.maxY - bounds.minY
    const groupId = generateId()
    const now = Date.now()

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      const maxOrder = Math.max(...selectedIds.map((id) => state.elements[id].order))

      state.elements[groupId] = {
        id: groupId,
        type: 'group',
        name: 'Group',
        x: bounds.minX,
        y: bounds.minY,
        width: groupWidth,
        height: groupHeight,
        rotation: 0,
      scaleX: 1,
      scaleY: 1,
        lockAspectRatio: false,
        parentId: null,
        order: maxOrder,
        visible: true,
        locked: false,
        opacity: 1,
        blendMode: 'normal',
        fills: [],
        strokes: [],
        effects: [],
        createdAt: now,
        updatedAt: now,
      }

      selectedIds.forEach((id) => {
        const el = state.elements[id]
        el.x = el.x - bounds.minX
        el.y = el.y - bounds.minY
        el.parentId = groupId
        state.rootElementIds = state.rootElementIds.filter((rid) => rid !== id)
      })

      state.rootElementIds.push(groupId)
      state.selectedIds = [groupId]
    })
  },

  ungroupSelected: () => {
    const { selectedIds, elements } = get()
    if (selectedIds.length !== 1) return

    const groupId = selectedIds[0]
    const group = elements[groupId]
    if (!group || group.type !== 'group') return

    const children = Object.values(elements).filter((el) => el.parentId === groupId)

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      children.forEach((child) => {
        const el = state.elements[child.id]
        el.x = el.x + group.x
        el.y = el.y + group.y
        el.parentId = null
        state.rootElementIds.push(el.id)
      })

      delete state.elements[groupId]
      state.rootElementIds = state.rootElementIds.filter((rid) => rid !== groupId)
      state.selectedIds = children.map((c) => c.id)
    })
  },
})
