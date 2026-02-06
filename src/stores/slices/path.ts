import type { SliceCreator, PathState, PathActions, Point } from './types'

export const initialPathState: PathState = {
  activePathId: null,
  pathPreviewPoint: null,
  selectedAnchorIndex: null,
  isDraggingHandle: false,
}

export const createPathSlice: SliceCreator<PathActions> = (set, get) => ({
  startPath: (point: Point) => {
    const newId = get().addElement({
      type: 'path',
      name: `Path ${get().rootElementIds.length + 1}`,
      x: point.x,
      y: point.y,
      width: 0,
      height: 0,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      lockAspectRatio: false,
      parentId: null,
      visible: true,
      locked: false,
      opacity: 1,
      blendMode: 'normal',
      fills: [],
      strokes: [
        {
          color: '#000000',
          width: 2,
          opacity: 1,
          align: 'center',
          cap: 'round',
          join: 'round',
        },
      ],
      effects: [],
      points: [{ x: 0, y: 0 }],
      closed: false,
      controlPoints: {},
    } as any)

    set((state) => {
      state.activePathId = newId
      state.isDraggingHandle = false
    })

    return newId
  },

  addPointToPath: (point: Point, dragPoint?: Point) => {
    const { activePathId, elements } = get()
    if (!activePathId) return

    const pathElement = elements[activePathId]
    if (!pathElement || pathElement.type !== 'path') return

    const localPoint = {
      x: point.x - pathElement.x,
      y: point.y - pathElement.y,
    }

    set((state) => {
      const path = state.elements[activePathId]
      if (path.type !== 'path') return

      const anchorIndex = path.points.length
      path.points.push(localPoint)

      if (dragPoint) {
        const localDragPoint = {
          x: dragPoint.x - pathElement.x,
          y: dragPoint.y - pathElement.y,
        }

        const dx = localDragPoint.x - localPoint.x
        const dy = localDragPoint.y - localPoint.y

        path.controlPoints[anchorIndex] = {
          cp1: { x: localPoint.x - dx, y: localPoint.y - dy },
          cp2: { x: localDragPoint.x, y: localDragPoint.y },
          type: 'smooth',
        }

        if (anchorIndex > 0) {
          if (!path.controlPoints[anchorIndex - 1]) {
            path.controlPoints[anchorIndex - 1] = { type: 'corner' }
          }
          path.controlPoints[anchorIndex - 1].cp2 = {
            x: localPoint.x - dx,
            y: localPoint.y - dy,
          }
        }
      } else {
        path.controlPoints[anchorIndex] = { type: 'corner' }
      }

      path.updatedAt = Date.now()
    })

    get().pushHistory()
  },

  finishPath: () => {
    const { activePathId } = get()
    if (!activePathId) return

    set((state) => {
      state.activePathId = null
      state.pathPreviewPoint = null
      state.selectedAnchorIndex = null
      state.isDraggingHandle = false
    })

    get().setTool('select')
  },

  closePath: () => {
    const { activePathId } = get()
    if (!activePathId) return

    set((state) => {
      const path = state.elements[activePathId]
      if (path && path.type === 'path') {
        path.closed = true
        path.updatedAt = Date.now()
      }
      state.activePathId = null
      state.pathPreviewPoint = null
      state.selectedAnchorIndex = null
      state.isDraggingHandle = false
    })

    get().pushHistory()
    get().setTool('select')
  },

  cancelPath: () => {
    const { activePathId } = get()
    if (!activePathId) return

    get().deleteElement(activePathId)

    set((state) => {
      state.activePathId = null
      state.pathPreviewPoint = null
      state.selectedAnchorIndex = null
      state.isDraggingHandle = false
    })
  },

  setPathPreviewPoint: (point: Point | null) => {
    set((state) => {
      state.pathPreviewPoint = point
    })
  },

  selectAnchorPoint: (index: number | null) => {
    set((state) => {
      state.selectedAnchorIndex = index
    })
  },

  moveAnchorPoint: (pathId: string, anchorIndex: number, newPosition: Point) => {
    const pathElement = get().elements[pathId]
    if (!pathElement || pathElement.type !== 'path') return

    const localPos = {
      x: newPosition.x - pathElement.x,
      y: newPosition.y - pathElement.y,
    }

    set((state) => {
      const path = state.elements[pathId]
      if (path.type !== 'path') return

      const oldPos = path.points[anchorIndex]
      const dx = localPos.x - oldPos.x
      const dy = localPos.y - oldPos.y

      path.points[anchorIndex] = localPos

      const cp = path.controlPoints[anchorIndex]
      if (cp) {
        if (cp.cp1) {
          cp.cp1 = { x: cp.cp1.x + dx, y: cp.cp1.y + dy }
        }
        if (cp.cp2) {
          cp.cp2 = { x: cp.cp2.x + dx, y: cp.cp2.y + dy }
        }
      }

      path.updatedAt = Date.now()
    })

    get().pushHistory()
  },

  addAnchorPoint: (pathId: string, segmentIndex: number, position: Point) => {
    const pathElement = get().elements[pathId]
    if (!pathElement || pathElement.type !== 'path') return

    const localPos = {
      x: position.x - pathElement.x,
      y: position.y - pathElement.y,
    }

    set((state) => {
      const path = state.elements[pathId]
      if (path.type !== 'path') return

      path.points.splice(segmentIndex + 1, 0, localPos)

      const newControlPoints: typeof path.controlPoints = {}
      Object.keys(path.controlPoints).forEach((key) => {
        const idx = parseInt(key)
        if (idx <= segmentIndex) {
          newControlPoints[idx] = path.controlPoints[idx]
        } else {
          newControlPoints[idx + 1] = path.controlPoints[idx]
        }
      })

      newControlPoints[segmentIndex + 1] = { type: 'corner' }
      path.controlPoints = newControlPoints
      path.updatedAt = Date.now()
    })

    get().pushHistory()
  },

  deleteAnchorPoint: (pathId: string, anchorIndex: number) => {
    const pathElement = get().elements[pathId]
    if (!pathElement || pathElement.type !== 'path') return
    if (pathElement.points.length <= 2) return

    set((state) => {
      const path = state.elements[pathId]
      if (path.type !== 'path') return

      path.points.splice(anchorIndex, 1)

      const newControlPoints: typeof path.controlPoints = {}
      Object.keys(path.controlPoints).forEach((key) => {
        const idx = parseInt(key)
        if (idx < anchorIndex) {
          newControlPoints[idx] = path.controlPoints[idx]
        } else if (idx > anchorIndex) {
          newControlPoints[idx - 1] = path.controlPoints[idx]
        }
      })

      path.controlPoints = newControlPoints
      path.updatedAt = Date.now()
      state.selectedAnchorIndex = null
    })

    get().pushHistory()
  },

  convertAnchorPoint: (pathId: string, anchorIndex: number, type: 'corner' | 'smooth') => {
    const pathElement = get().elements[pathId]
    if (!pathElement || pathElement.type !== 'path') return

    set((state) => {
      const path = state.elements[pathId]
      if (path.type !== 'path') return

      const cp = path.controlPoints[anchorIndex]
      if (!cp) {
        path.controlPoints[anchorIndex] = { type }
        return
      }

      if (type === 'smooth' && cp.cp1) {
        const anchor = path.points[anchorIndex]
        const dx = anchor.x - cp.cp1.x
        const dy = anchor.y - cp.cp1.y
        cp.cp2 = { x: anchor.x + dx, y: anchor.y + dy }
        cp.type = 'smooth'
      } else {
        cp.type = type
      }

      path.updatedAt = Date.now()
    })

    get().pushHistory()
  },

  updateControlPoint: (
    pathId: string,
    anchorIndex: number,
    handle: 'cp1' | 'cp2',
    position: Point
  ) => {
    const pathElement = get().elements[pathId]
    if (!pathElement || pathElement.type !== 'path') return

    const localPos = {
      x: position.x - pathElement.x,
      y: position.y - pathElement.y,
    }

    set((state) => {
      const path = state.elements[pathId]
      if (path.type !== 'path') return

      if (!path.controlPoints[anchorIndex]) {
        path.controlPoints[anchorIndex] = { type: 'corner' }
      }

      const cp = path.controlPoints[anchorIndex]
      cp[handle] = localPos

      if (cp.type === 'smooth') {
        const anchor = path.points[anchorIndex]
        const dx = anchor.x - localPos.x
        const dy = anchor.y - localPos.y

        const otherHandle = handle === 'cp1' ? 'cp2' : 'cp1'
        cp[otherHandle] = { x: anchor.x + dx, y: anchor.y + dy }
      }

      path.updatedAt = Date.now()
    })

    get().pushHistory()
  },

  bendSegment: (pathId: string, segmentIndex: number, bendPoint: Point) => {
    const pathElement = get().elements[pathId]
    if (!pathElement || pathElement.type !== 'path') return

    const localBendPoint = {
      x: bendPoint.x - pathElement.x,
      y: bendPoint.y - pathElement.y,
    }

    set((state) => {
      const path = state.elements[pathId]
      if (path.type !== 'path') return

      const p0 = path.points[segmentIndex]
      const p1 = path.points[segmentIndex + 1]

      const dx = p1.x - p0.x
      const dy = p1.y - p0.y
      const segmentLength = Math.sqrt(dx * dx + dy * dy)

      const nx = dx / segmentLength
      const ny = dy / segmentLength
      const px = -ny
      const py = nx

      const toBend = { x: localBendPoint.x - p0.x, y: localBendPoint.y - p0.y }
      const dotProduct = toBend.x * nx + toBend.y * ny
      const projection = { x: p0.x + nx * dotProduct, y: p0.y + ny * dotProduct }

      const dist = Math.sqrt(
        Math.pow(localBendPoint.x - projection.x, 2) +
          Math.pow(localBendPoint.y - projection.y, 2)
      )

      const cross = dx * (localBendPoint.y - p0.y) - dy * (localBendPoint.x - p0.x)
      const sign = cross >= 0 ? 1 : -1

      const t1 = 0.33
      const t2 = 0.67

      const cp1 = {
        x: p0.x + nx * segmentLength * t1 + px * dist * sign,
        y: p0.y + ny * segmentLength * t1 + py * dist * sign,
      }

      const cp2 = {
        x: p0.x + nx * segmentLength * t2 + px * dist * sign,
        y: p0.y + ny * segmentLength * t2 + py * dist * sign,
      }

      if (!path.controlPoints[segmentIndex]) {
        path.controlPoints[segmentIndex] = { type: 'smooth' }
      }
      path.controlPoints[segmentIndex].cp2 = cp2
      path.controlPoints[segmentIndex].type = 'smooth'

      if (!path.controlPoints[segmentIndex + 1]) {
        path.controlPoints[segmentIndex + 1] = { type: 'smooth' }
      }
      path.controlPoints[segmentIndex + 1].cp1 = cp1
      path.controlPoints[segmentIndex + 1].type = 'smooth'

      path.updatedAt = Date.now()
    })

    get().pushHistory()
  },
})
