import type { SliceCreator, VariablesState, VariablesActions } from './types'
import type { Variable } from '@/features/variables/types'
import { generateId } from '@/lib/utils'

export const initialVariablesState: VariablesState = {
  variables: {},
  variableBindings: {},
}

export const createVariablesSlice: SliceCreator<VariablesActions> = (set, get) => ({
  addVariable: (variable) => {
    const id = generateId()
    set((state) => {
      state.variables[id] = { ...variable, id } as Variable
    })
    return id
  },

  updateVariable: (id, updates) => {
    set((state) => {
      const variable = state.variables[id]
      if (variable) {
        Object.assign(variable, updates)
      }
    })

    // Re-apply bindings when variable value changes
    if ('value' in updates) {
      get().applyVariableBindings()
    }
  },

  deleteVariable: (id) => {
    set((state) => {
      delete state.variables[id]
      // Remove all bindings to this variable
      for (const elementId of Object.keys(state.variableBindings)) {
        state.variableBindings[elementId] = state.variableBindings[elementId].filter(
          (b) => b.variableId !== id
        )
        if (state.variableBindings[elementId].length === 0) {
          delete state.variableBindings[elementId]
        }
      }
    })
  },

  bindVariable: (elementId, variableId, property) => {
    set((state) => {
      if (!state.variableBindings[elementId]) {
        state.variableBindings[elementId] = []
      }
      // Remove existing binding for same property
      state.variableBindings[elementId] = state.variableBindings[elementId].filter(
        (b) => b.property !== property
      )
      state.variableBindings[elementId].push({ variableId, property })
    })

    // Apply immediately
    get().applyVariableBindings()
  },

  unbindVariable: (elementId, property) => {
    set((state) => {
      if (state.variableBindings[elementId]) {
        state.variableBindings[elementId] = state.variableBindings[elementId].filter(
          (b) => b.property !== property
        )
        if (state.variableBindings[elementId].length === 0) {
          delete state.variableBindings[elementId]
        }
      }
    })
  },

  applyVariableBindings: () => {
    const { variables, variableBindings } = get()

    set((state) => {
      for (const [elementId, bindings] of Object.entries(variableBindings)) {
        const element = state.elements[elementId]
        if (!element) continue

        for (const binding of bindings) {
          const variable = variables[binding.variableId]
          if (!variable) continue

          // Apply variable value based on property path
          applyValueToProperty(element, binding.property, variable.value)
        }
      }
    })
  },

  exportVariablesJSON: () => {
    const { variables } = get()
    return JSON.stringify(Object.values(variables), null, 2)
  },

  exportVariablesCSS: () => {
    const { variables } = get()
    const lines = [':root {']

    for (const v of Object.values(variables)) {
      const cssName = `--${v.name.replace(/\s+/g, '-').toLowerCase()}`
      switch (v.type) {
        case 'color':
          lines.push(`  ${cssName}: ${v.value};`)
          break
        case 'number': {
          const unit = v.unit || 'px'
          lines.push(`  ${cssName}: ${v.value}${unit};`)
          break
        }
        case 'string':
          lines.push(`  ${cssName}: ${v.value};`)
          break
      }
    }

    lines.push('}')
    return lines.join('\n')
  },

  importVariables: (json) => {
    try {
      const parsed = JSON.parse(json)
      if (!Array.isArray(parsed)) return

      set((state) => {
        for (const v of parsed) {
          if (v.name && v.type && 'value' in v) {
            const id = v.id || generateId()
            state.variables[id] = { ...v, id } as Variable
          }
        }
      })
    } catch {
      // Invalid JSON
    }
  },
})

// Apply value to a nested property path like 'fills[0].color'
function applyValueToProperty(obj: any, path: string, value: any) {
  const parts = path.split(/[.\[\]]/).filter(Boolean)
  let current = obj

  for (let i = 0; i < parts.length - 1; i++) {
    const key = isNaN(Number(parts[i])) ? parts[i] : Number(parts[i])
    if (current[key] === undefined) return
    current = current[key]
  }

  const lastKey = parts[parts.length - 1]
  const key = isNaN(Number(lastKey)) ? lastKey : Number(lastKey)
  current[key] = value
}
