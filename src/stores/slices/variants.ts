import type { SliceCreator, VariantsActions, ComponentElement, ComponentSetElement, InstanceElement, VariantProperty, VariantConfig, ComponentProperty } from './types'
import { generateId } from '@/lib/utils'
import { DEFAULT_VARIANT_GRID, DEFAULT_CORNER_RADIUS } from '@/features/elements/types'

export const createVariantsSlice: SliceCreator<VariantsActions> = (set, get) => ({
  combineAsVariants: (componentIds: string[]) => {
    if (componentIds.length < 2) return null

    const { elements } = get()
    const components = componentIds
      .map((id) => elements[id])
      .filter((el): el is ComponentElement => el?.type === 'component')

    if (components.length < 2) return null

    const bounds = components.reduce(
      (acc, comp) => ({
        minX: Math.min(acc.minX, comp.x),
        minY: Math.min(acc.minY, comp.y),
        maxX: Math.max(acc.maxX, comp.x + comp.width),
        maxY: Math.max(acc.maxY, comp.y + comp.height),
      }),
      { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }
    )

    const componentSetId = generateId()
    const now = Date.now()
    const variantValues = components.map((c) => c.name)

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      const maxOrder = Math.max(...components.map((c) => c.order))

      const componentSet: ComponentSetElement = {
        id: componentSetId,
        type: 'component-set',
        name: 'Component Set',
        x: bounds.minX,
        y: bounds.minY,
        width: bounds.maxX - bounds.minX,
        height: bounds.maxY - bounds.minY,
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
        strokes: [{ color: '#9747FF', width: 2, opacity: 1, align: 'inside', cap: 'round', join: 'round', dash: [4, 4] }],
        effects: [],
        createdAt: now,
        updatedAt: now,
        cornerRadius: DEFAULT_CORNER_RADIUS,
        clipContent: false,
        variantProperties: [
          {
            type: 'variant',
            name: 'Variant',
            values: variantValues,
            defaultValue: variantValues[0],
          },
        ],
        variantIds: componentIds,
        defaultVariantId: componentIds[0],
        variantGrid: DEFAULT_VARIANT_GRID,
      }

      state.elements[componentSetId] = componentSet
      state.componentSets[componentSetId] = componentSet

      componentIds.forEach((id, index) => {
        const comp = state.elements[id] as ComponentElement
        if (comp) {
          comp.componentSetId = componentSetId
          comp.variantConfig = {
            propertyValues: { Variant: variantValues[index] },
          }
          comp.parentId = componentSetId
          comp.x = comp.x - bounds.minX
          comp.y = comp.y - bounds.minY
          state.rootElementIds = state.rootElementIds.filter((rid) => rid !== id)
        }
      })

      state.rootElementIds.push(componentSetId)
      state.selectedIds = [componentSetId]
    })

    return componentSetId
  },

  addVariantToSet: (componentSetId: string, componentId?: string) => {
    const componentSet = get().elements[componentSetId] as ComponentSetElement
    if (!componentSet || componentSet.type !== 'component-set') return null

    if (componentId) {
      const component = get().elements[componentId] as ComponentElement
      if (!component || component.type !== 'component') return null

      set((state) => {
        const compSet = state.elements[componentSetId] as ComponentSetElement
        const comp = state.elements[componentId] as ComponentElement

        compSet.variantIds.push(componentId)
        comp.componentSetId = componentSetId
        comp.parentId = componentSetId

        const defaultConfig: Record<string, string> = {}
        compSet.variantProperties.forEach((prop) => {
          defaultConfig[prop.name] = `${prop.name} ${compSet.variantIds.length}`
          if (!prop.values.includes(defaultConfig[prop.name])) {
            prop.values.push(defaultConfig[prop.name])
          }
        })
        comp.variantConfig = { propertyValues: defaultConfig }

        comp.x = comp.x - componentSet.x
        comp.y = comp.y - componentSet.y

        state.rootElementIds = state.rootElementIds.filter((rid) => rid !== componentId)
      })

      return componentId
    }

    const defaultVariant = get().elements[componentSet.defaultVariantId] as ComponentElement
    if (!defaultVariant) return null

    const newVariantId = generateId()
    const now = Date.now()

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      const compSet = state.elements[componentSetId] as ComponentSetElement

      const newVariant: ComponentElement = {
        ...JSON.parse(JSON.stringify(defaultVariant)),
        id: newVariantId,
        name: `${defaultVariant.name} ${compSet.variantIds.length + 1}`,
        x: (compSet.variantIds.length % compSet.variantGrid.columns) * (defaultVariant.width + compSet.variantGrid.spacing),
        y: Math.floor(compSet.variantIds.length / compSet.variantGrid.columns) * (defaultVariant.height + compSet.variantGrid.spacing),
        parentId: componentSetId,
        componentSetId: componentSetId,
        createdAt: now,
        updatedAt: now,
        properties: [],
      }

      const defaultConfig: Record<string, string> = {}
      compSet.variantProperties.forEach((prop) => {
        defaultConfig[prop.name] = `${prop.name} ${compSet.variantIds.length + 1}`
        if (!prop.values.includes(defaultConfig[prop.name])) {
          prop.values.push(defaultConfig[prop.name])
        }
      })
      newVariant.variantConfig = { propertyValues: defaultConfig }

      state.elements[newVariantId] = newVariant
      state.components[newVariantId] = newVariant
      compSet.variantIds.push(newVariantId)

      const allVariants = compSet.variantIds.map((id) => state.elements[id]).filter(Boolean)
      const maxRight = Math.max(...allVariants.map((v) => v.x + v.width))
      const maxBottom = Math.max(...allVariants.map((v) => v.y + v.height))
      compSet.width = maxRight
      compSet.height = maxBottom

      const defaultChildren = Object.values(state.elements).filter(
        (el) => el.parentId === defaultVariant.id
      )
      defaultChildren.forEach((child) => {
        const newChildId = generateId()
        const newChild = {
          ...JSON.parse(JSON.stringify(child)),
          id: newChildId,
          parentId: newVariantId,
          createdAt: now,
          updatedAt: now,
        }
        state.elements[newChildId] = newChild
      })
    })

    return newVariantId
  },

  removeVariantFromSet: (componentSetId: string, variantId: string) => {
    const componentSet = get().elements[componentSetId] as ComponentSetElement
    if (!componentSet || componentSet.type !== 'component-set') return
    if (componentSet.variantIds.length <= 1) return

    set((state) => {
      state.past.push({
        elements: JSON.parse(JSON.stringify(state.elements)),
        rootElementIds: [...state.rootElementIds],
      })
      state.future = []

      const compSet = state.elements[componentSetId] as ComponentSetElement
      compSet.variantIds = compSet.variantIds.filter((id) => id !== variantId)

      if (compSet.defaultVariantId === variantId) {
        compSet.defaultVariantId = compSet.variantIds[0]
      }

      const deleteRecursive = (elementId: string) => {
        const children = Object.values(state.elements).filter(
          (el) => el.parentId === elementId
        )
        children.forEach((child) => deleteRecursive(child.id))
        delete state.elements[elementId]
        delete state.components[elementId]
      }
      deleteRecursive(variantId)
    })
  },

  addVariantProperty: (componentSetId: string, property: VariantProperty) => {
    const componentSet = get().elements[componentSetId] as ComponentSetElement
    if (!componentSet || componentSet.type !== 'component-set') return

    set((state) => {
      const compSet = state.elements[componentSetId] as ComponentSetElement
      compSet.variantProperties.push(property)

      compSet.variantIds.forEach((variantId) => {
        const variant = state.elements[variantId] as ComponentElement
        if (variant?.variantConfig) {
          variant.variantConfig.propertyValues[property.name] = property.defaultValue
        }
      })

      compSet.updatedAt = Date.now()
    })
  },

  updateVariantProperty: (componentSetId: string, propertyName: string, updates: Partial<VariantProperty>) => {
    const componentSet = get().elements[componentSetId] as ComponentSetElement
    if (!componentSet || componentSet.type !== 'component-set') return

    set((state) => {
      const compSet = state.elements[componentSetId] as ComponentSetElement
      const propIndex = compSet.variantProperties.findIndex((p) => p.name === propertyName)
      if (propIndex !== -1) {
        Object.assign(compSet.variantProperties[propIndex], updates)
      }
      compSet.updatedAt = Date.now()
    })
  },

  removeVariantProperty: (componentSetId: string, propertyName: string) => {
    const componentSet = get().elements[componentSetId] as ComponentSetElement
    if (!componentSet || componentSet.type !== 'component-set') return
    if (componentSet.variantProperties.length <= 1) return

    set((state) => {
      const compSet = state.elements[componentSetId] as ComponentSetElement
      compSet.variantProperties = compSet.variantProperties.filter((p) => p.name !== propertyName)

      compSet.variantIds.forEach((variantId) => {
        const variant = state.elements[variantId] as ComponentElement
        if (variant?.variantConfig) {
          delete variant.variantConfig.propertyValues[propertyName]
        }
      })

      compSet.updatedAt = Date.now()
    })
  },

  setVariantConfig: (componentId: string, config: VariantConfig) => {
    const component = get().elements[componentId] as ComponentElement
    if (!component || component.type !== 'component') return

    set((state) => {
      const comp = state.elements[componentId] as ComponentElement
      comp.variantConfig = config
      comp.updatedAt = Date.now()
    })
  },

  getComponentSetVariants: (componentSetId: string) => {
    const componentSet = get().elements[componentSetId] as ComponentSetElement
    if (!componentSet || componentSet.type !== 'component-set') return []

    return componentSet.variantIds
      .map((id) => get().elements[id] as ComponentElement)
      .filter(Boolean)
  },

  switchInstanceVariant: (instanceId: string, variantValues: Record<string, string>) => {
    const instance = get().elements[instanceId] as InstanceElement
    if (!instance || instance.type !== 'instance') return

    const component = get().elements[instance.componentId] as ComponentElement
    if (!component || !component.componentSetId) return

    const componentSet = get().elements[component.componentSetId] as ComponentSetElement
    if (!componentSet) return

    const targetVariant = componentSet.variantIds
      .map((id) => get().elements[id] as ComponentElement)
      .find((variant) => {
        if (!variant?.variantConfig) return false
        return Object.entries(variantValues).every(
          ([key, value]) => variant.variantConfig?.propertyValues[key] === value
        )
      })

    if (!targetVariant) return

    set((state) => {
      const inst = state.elements[instanceId] as InstanceElement
      inst.componentId = targetVariant.id
      inst.selectedVariant = variantValues
      inst.updatedAt = Date.now()
    })
  },

  getAvailableComponentSets: () => {
    return Object.values(get().elements).filter(
      (el): el is ComponentSetElement => el.type === 'component-set'
    )
  },

  addComponentProperty: (componentId: string, property: ComponentProperty) => {
    const component = get().elements[componentId] as ComponentElement
    if (!component || component.type !== 'component') return

    set((state) => {
      const comp = state.elements[componentId] as ComponentElement
      if (!comp.properties) {
        comp.properties = []
      }
      comp.properties.push(property)
      comp.updatedAt = Date.now()
    })
  },

  updateComponentProperty: (componentId: string, propertyName: string, updates: Partial<ComponentProperty>) => {
    const component = get().elements[componentId] as ComponentElement
    if (!component || component.type !== 'component' || !component.properties) return

    set((state) => {
      const comp = state.elements[componentId] as ComponentElement
      const propIndex = comp.properties.findIndex((p) => p.name === propertyName)
      if (propIndex !== -1) {
        Object.assign(comp.properties[propIndex], updates)
      }
      comp.updatedAt = Date.now()
    })
  },

  removeComponentProperty: (componentId: string, propertyName: string) => {
    const component = get().elements[componentId] as ComponentElement
    if (!component || component.type !== 'component' || !component.properties) return

    set((state) => {
      const comp = state.elements[componentId] as ComponentElement
      comp.properties = comp.properties.filter((p) => p.name !== propertyName)
      comp.updatedAt = Date.now()
    })
  },

  setInstancePropertyValue: (instanceId: string, propertyName: string, value: string | boolean) => {
    const instance = get().elements[instanceId] as InstanceElement
    if (!instance || instance.type !== 'instance') return

    set((state) => {
      const inst = state.elements[instanceId] as InstanceElement
      if (!inst.propertyOverrides) {
        inst.propertyOverrides = {}
      }
      inst.propertyOverrides[propertyName] = value
      inst.updatedAt = Date.now()
    })
  },
})
