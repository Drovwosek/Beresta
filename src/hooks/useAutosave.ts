import { useEffect, useRef } from 'react'
import { useEditorStore } from '@/stores'

/**
 * Hook to automatically save editor state to localStorage
 * Runs every autoSaveInterval milliseconds when autoSaveEnabled is true
 */
export function useAutosave() {
  const autoSave = useEditorStore((s) => s.autoSave)
  const setSaving = useEditorStore((s) => s.setSaving)
  const autoSaveEnabled = useEditorStore((s) => s.autoSaveEnabled)
  const autoSaveInterval = useEditorStore((s) => s.autoSaveInterval)

  const intervalRef = useRef<number | null>(null)

  useEffect(() => {
    if (!autoSaveEnabled) {
      // Clear interval if autosave is disabled
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      return
    }

    // Setup autosave interval
    intervalRef.current = setInterval(() => {
      setSaving(true)

      // Perform autosave
      autoSave()

      // Reset saving state after a short delay
      setTimeout(() => {
        setSaving(false)
      }, 500)
    }, autoSaveInterval)

    // Cleanup on unmount or when dependencies change
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [autoSave, setSaving, autoSaveEnabled, autoSaveInterval])

  // Also save on window beforeunload (when user closes tab)
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (autoSaveEnabled) {
        autoSave()
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [autoSave, autoSaveEnabled])
}
