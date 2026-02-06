import type { SliceCreator, ComponentsState, ComponentsActions, ComponentElement, InstanceElement, Element } from './types'
import { generateId } from '@/lib/utils'

export const initialComponentsState: ComponentsState = {
  components: {},
  componentSets: {},
}

export const createComponentsSlice: SliceCreator<ComponentsActions> = (set, get) => ({
  createComponent: () => {
    const { selectedIds, elements } = get()
    if (selectedIds.length === 0) return null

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

    const componentWidth = bounds.maxX - bounds.minX
    const componentHeight = bounds.maxY - bounds.minY
    const componentId = generateId()
    const now = Date.now()

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      const maxOrder = Math.max(...selectedIds.map((id) => state.elements[id].order))

      const component: ComponentElement = {
        id: componentId,
        type: 'component',
        name: 'Component',
        x: bounds.minX,
        y: bounds.minY,
        width: componentWidth,
        height: componentHeight,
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
        fills: [{ type: 'solid', color: '#FFFFFF', opacity: 1 }],
        strokes: [],
        effects: [],
        createdAt: now,
        updatedAt: now,
        cornerRadius: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0, uniform: true },
        clipContent: true,
        properties: [],
      }

      state.elements[componentId] = component
      state.components[componentId] = component

      selectedIds.forEach((id) => {
        const el = state.elements[id]
        el.x = el.x - bounds.minX
        el.y = el.y - bounds.minY
        el.parentId = componentId
        state.rootElementIds = state.rootElementIds.filter((rid) => rid !== id)
      })

      state.rootElementIds.push(componentId)
      state.selectedIds = [componentId]
    })

    return componentId
  },

  createInstance: (componentId: string, position?: { x: number; y: number }) => {
    const component = get().elements[componentId] as ComponentElement
    if (!component || component.type !== 'component') return null

    const instanceId = generateId()
    const now = Date.now()
    const pos = position || { x: component.x + component.width + 50, y: component.y }

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      const maxOrder = Math.max(0, ...Object.values(state.elements).map((e) => e.order))

      const instance: InstanceElement = {
        id: instanceId,
        type: 'instance',
        name: `${component.name} Instance`,
        x: pos.x,
        y: pos.y,
        width: component.width,
        height: component.height,
        rotation: 0,
      scaleX: 1,
      scaleY: 1,
        lockAspectRatio: false,
        parentId: null,
        order: maxOrder + 1,
        visible: true,
        locked: false,
        opacity: 1,
        blendMode: 'normal',
        fills: [...component.fills],
        strokes: [...component.strokes],
        effects: [...component.effects],
        createdAt: now,
        updatedAt: now,
        componentId: componentId,
        overrides: {},
        cornerRadius: { ...component.cornerRadius },
        clipContent: component.clipContent,
        propertyOverrides: {},
      }

      state.elements[instanceId] = instance
      state.rootElementIds.push(instanceId)
      state.selectedIds = [instanceId]
    })

    return instanceId
  },

  detachInstance: (instanceId: string) => {
    const instance = get().elements[instanceId] as InstanceElement
    if (!instance || instance.type !== 'instance') return

    const component = get().elements[instance.componentId] as ComponentElement
    if (!component) return

    const componentChildren = get().getChildrenOf(instance.componentId)

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      const groupId = instanceId
      state.elements[groupId] = {
        ...instance,
        type: 'group',
        name: `${component.name} (Detached)`,
      } as any

      componentChildren.forEach((child, index) => {
        const newChildId = generateId()
        const overrides = instance.overrides[child.id] || {}

        const newChild = {
          ...child,
          ...overrides,
          id: newChildId,
          parentId: groupId,
          x: child.x + (overrides.x !== undefined ? overrides.x - child.x : 0),
          y: child.y + (overrides.y !== undefined ? overrides.y - child.y : 0),
          order: index,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        } as Element

        state.elements[newChildId] = newChild
      })
    })
  },

  resetInstance: (instanceId: string) => {
    const instance = get().elements[instanceId] as InstanceElement
    if (!instance || instance.type !== 'instance') return

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      const inst = state.elements[instanceId] as InstanceElement
      inst.overrides = {}
      inst.updatedAt = Date.now()
    })
  },

  updateInstanceOverride: (instanceId: string, elementId: string, updates: Partial<Element>) => {
    const instance = get().elements[instanceId] as InstanceElement
    if (!instance || instance.type !== 'instance') return

    set((state) => {
      const inst = state.elements[instanceId] as InstanceElement
      if (!inst.overrides[elementId]) {
        inst.overrides[elementId] = {}
      }
      Object.assign(inst.overrides[elementId], updates)
      inst.updatedAt = Date.now()
    })

    get().pushHistory()
  },

  getComponentChildren: (componentId: string) => {
    return Object.values(get().elements)
      .filter((el) => el.parentId === componentId)
      .sort((a, b) => a.order - b.order)
  },

  swapInstance: (instanceId: string, newComponentId: string) => {
    const instance = get().elements[instanceId] as InstanceElement
    if (!instance || instance.type !== 'instance') return

    const newComponent = get().elements[newComponentId] as ComponentElement
    if (!newComponent || newComponent.type !== 'component') return

    if (instance.componentId === newComponentId) return

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      const inst = state.elements[instanceId] as InstanceElement
      inst.componentId = newComponentId
      inst.name = `${newComponent.name} Instance`
      inst.width = newComponent.width
      inst.height = newComponent.height
      inst.fills = [...newComponent.fills]
      inst.strokes = [...newComponent.strokes]
      inst.effects = [...newComponent.effects]
      inst.cornerRadius = { ...newComponent.cornerRadius }
      inst.clipContent = newComponent.clipContent
      inst.overrides = {}
      inst.updatedAt = Date.now()
    })
  },

  getAvailableComponents: () => {
    return Object.values(get().elements).filter(
      (el): el is ComponentElement => el.type === 'component'
    )
  },
})
