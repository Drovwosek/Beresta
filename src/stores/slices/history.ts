import { nanoid } from 'nanoid'
import type { SliceCreator, HistoryState, HistoryActions, EditorVersion, EditorState } from './types'

export const initialHistoryState: HistoryState = {
  versions: [],
  currentVersionId: null,
  lastSavedAt: null,
  isSaving: false,
  autoSaveEnabled: true,
  autoSaveInterval: 30000, // 30 seconds
}

const STORAGE_KEY = 'beresta-autosave'
const MAX_VERSIONS = 20 // Keep only last 20 versions

export const createHistorySlice: SliceCreator<HistoryState & HistoryActions> = (set, get) => ({
  ...initialHistoryState,

  // Create a new version (snapshot of current state)
  createVersion: (name?: string, description?: string) => {
    const versionId = nanoid()
    const timestamp = Date.now()

    set((state) => {
      // Get current state snapshot (excluding history itself to avoid recursion)
      const { versions, currentVersionId, lastSavedAt, isSaving, autoSaveEnabled, autoSaveInterval, ...snapshot } = state as any

      const newVersion: EditorVersion = {
        id: versionId,
        name,
        description,
        timestamp,
        snapshot: snapshot as EditorState,
        isAutoSave: !name, // If no name provided, it's an autosave
      }

      // Add new version
      state.versions.push(newVersion)
      state.currentVersionId = versionId
      state.lastSavedAt = timestamp

      // Keep only last MAX_VERSIONS
      if (state.versions.length > MAX_VERSIONS) {
        // Keep named versions, remove oldest autosaves
        const namedVersions = state.versions.filter((v) => !v.isAutoSave)
        const autoSaves = state.versions.filter((v) => v.isAutoSave)

        if (autoSaves.length > MAX_VERSIONS - namedVersions.length) {
          const toKeep = MAX_VERSIONS - namedVersions.length
          const sortedAutoSaves = autoSaves.sort((a, b) => b.timestamp - a.timestamp)
          state.versions = [...namedVersions, ...sortedAutoSaves.slice(0, toKeep)]
        }
      }

      // Sort versions by timestamp (newest first)
      state.versions.sort((a, b) => b.timestamp - a.timestamp)
    })

    return versionId
  },

  // Delete a version
  deleteVersion: (versionId: string) => {
    set((state) => {
      state.versions = state.versions.filter((v) => v.id !== versionId)
      if (state.currentVersionId === versionId) {
        state.currentVersionId = state.versions[0]?.id || null
      }
    })
  },

  // Restore to a previous version
  restoreVersion: (versionId: string) => {
    const version = get().versions.find((v) => v.id === versionId)
    if (!version) return

    set((state) => {
      // Restore the snapshot, but keep current history
      const currentHistory = {
        versions: state.versions,
        currentVersionId: versionId,
        lastSavedAt: state.lastSavedAt,
        isSaving: state.isSaving,
        autoSaveEnabled: state.autoSaveEnabled,
        autoSaveInterval: state.autoSaveInterval,
      }

      // Apply snapshot
      Object.assign(state, version.snapshot)

      // Restore history
      Object.assign(state, currentHistory)
    })
  },

  // Rename a version
  renameVersion: (versionId: string, name: string) => {
    set((state) => {
      const version = state.versions.find((v) => v.id === versionId)
      if (version) {
        version.name = name
        version.isAutoSave = false // Mark as named version
      }
    })
  },

  // Update version description
  updateVersionDescription: (versionId: string, description: string) => {
    set((state) => {
      const version = state.versions.find((v) => v.id === versionId)
      if (version) {
        version.description = description
      }
    })
  },

  // Auto-save current state
  autoSave: () => {
    const state = get()
    if (!state.autoSaveEnabled || state.isSaving) return

    // Create autosave version
    const versionId = get().createVersion()

    // Save to localStorage
    try {
      const { versions, currentVersionId, lastSavedAt, isSaving, autoSaveEnabled, autoSaveInterval, ...snapshot } = state as any

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          versionId,
          timestamp: Date.now(),
          snapshot,
        })
      )
    } catch (error) {
      console.error('Failed to autosave:', error)
    }
  },

  // Toggle autosave
  toggleAutoSave: () => {
    set((state) => {
      state.autoSaveEnabled = !state.autoSaveEnabled
    })
  },

  // Set autosave interval
  setAutoSaveInterval: (interval: number) => {
    set((state) => {
      state.autoSaveInterval = interval
    })
  },

  // Set saving status
  setSaving: (isSaving: boolean) => {
    set((state) => {
      state.isSaving = isSaving
    })
  },

  // Get all versions
  getVersions: () => {
    return get().versions
  },

  // Get current version
  getCurrentVersion: () => {
    const state = get()
    if (!state.currentVersionId) return null
    return state.versions.find((v) => v.id === state.currentVersionId) || null
  },

  // Clear old autosave versions
  clearOldVersions: (keepCount: number) => {
    set((state) => {
      const namedVersions = state.versions.filter((v) => !v.isAutoSave)
      const autoSaves = state.versions.filter((v) => v.isAutoSave)
      const sortedAutoSaves = autoSaves.sort((a, b) => b.timestamp - a.timestamp)

      state.versions = [...namedVersions, ...sortedAutoSaves.slice(0, keepCount)]
    })
  },
})

// Utility function to load autosaved state from localStorage
export function loadAutosavedState(): any | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return null

    const { snapshot } = JSON.parse(saved)
    return snapshot
  } catch (error) {
    console.error('Failed to load autosaved state:', error)
    return null
  }
}
