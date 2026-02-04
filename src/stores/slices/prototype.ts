import type { SliceCreator, PrototypeState, PrototypeActions, PrototypeConnection, Interaction, TriggerConfig, Action, PresentSettings } from './types'
import { generateId } from '@/lib/utils'

export const initialPrototypeState: PrototypeState = {
  prototypeMode: false,
  prototypeConnections: {},
  presentMode: false,
  presentSettings: null,
  navigationHistory: [],
  currentOverlayId: null,
}

export const createPrototypeSlice: SliceCreator<PrototypeActions> = (set, get) => ({
  togglePrototypeMode: () => {
    set((state) => {
      state.prototypeMode = !state.prototypeMode
    })
  },

  setPrototypeMode: (enabled: boolean) => {
    set((state) => {
      state.prototypeMode = enabled
    })
  },

  addPrototypeConnection: (sourceId: string) => {
    const connectionId = generateId()

    set((state) => {
      state.prototypeConnections[connectionId] = {
        id: connectionId,
        sourceId,
        interactions: [],
      }
    })

    return connectionId
  },

  removePrototypeConnection: (connectionId: string) => {
    set((state) => {
      delete state.prototypeConnections[connectionId]
    })
  },

  updatePrototypeConnection: (connectionId: string, updates: Partial<PrototypeConnection>) => {
    set((state) => {
      if (state.prototypeConnections[connectionId]) {
        Object.assign(state.prototypeConnections[connectionId], updates)
      }
    })
  },

  addInteraction: (connectionId: string, trigger: TriggerConfig, action: Action) => {
    const interactionId = generateId()

    set((state) => {
      const connection = state.prototypeConnections[connectionId]
      if (connection) {
        connection.interactions.push({
          id: interactionId,
          trigger,
          action,
        })
      }
    })

    return interactionId
  },

  removeInteraction: (connectionId: string, interactionId: string) => {
    set((state) => {
      const connection = state.prototypeConnections[connectionId]
      if (connection) {
        connection.interactions = connection.interactions.filter(
          (i) => i.id !== interactionId
        )
      }
    })
  },

  updateInteraction: (connectionId: string, interactionId: string, updates: Partial<Interaction>) => {
    set((state) => {
      const connection = state.prototypeConnections[connectionId]
      if (connection) {
        const interaction = connection.interactions.find((i) => i.id === interactionId)
        if (interaction) {
          Object.assign(interaction, updates)
        }
      }
    })
  },

  getConnectionsForElement: (elementId: string) => {
    const { prototypeConnections } = get()
    return Object.values(prototypeConnections).filter((c) => c.sourceId === elementId)
  },

  getAllConnections: () => {
    return Object.values(get().prototypeConnections)
  },

  getFrames: () => {
    const { elements } = get()
    return Object.values(elements).filter((el) => el.type === 'frame')
  },

  togglePresentMode: () => {
    const { presentMode } = get()
    if (presentMode) {
      get().stopPresentation()
    } else {
      get().startPresentation()
    }
  },

  startPresentation: (startingFrameId?: string) => {
    const frames = get().getFrames()
    if (frames.length === 0) return

    const startFrame = startingFrameId
      ? frames.find((f) => f.id === startingFrameId)
      : frames[0]

    if (!startFrame) return

    set((state) => {
      state.presentMode = true
      state.presentSettings = {
        startingFrameId: startFrame.id,
        showDeviceFrame: false,
        backgroundColor: '#1a1a1a',
        showHotspotHints: true,
      }
      state.navigationHistory = [startFrame.id]
      state.currentOverlayId = null
    })
  },

  stopPresentation: () => {
    set((state) => {
      state.presentMode = false
      state.presentSettings = null
      state.navigationHistory = []
      state.currentOverlayId = null
    })
  },

  navigateToFrame: (frameId: string) => {
    const frame = get().elements[frameId]
    if (!frame || frame.type !== 'frame') return

    set((state) => {
      state.navigationHistory.push(frameId)
      state.currentOverlayId = null
    })
  },

  navigateBack: () => {
    set((state) => {
      if (state.navigationHistory.length > 1) {
        state.navigationHistory.pop()
        state.currentOverlayId = null
      }
    })
  },

  openOverlay: (overlayId: string) => {
    const frame = get().elements[overlayId]
    if (!frame || frame.type !== 'frame') return

    set((state) => {
      state.currentOverlayId = overlayId
    })
  },

  closeOverlay: () => {
    set((state) => {
      state.currentOverlayId = null
    })
  },

  updatePresentSettings: (settings: Partial<PresentSettings>) => {
    set((state) => {
      if (state.presentSettings) {
        Object.assign(state.presentSettings, settings)
      }
    })
  },
})
