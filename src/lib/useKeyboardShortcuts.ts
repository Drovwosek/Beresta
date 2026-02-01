import { useEffect } from 'react'
import { useEditorStore } from '@/stores'
import type { ToolType } from '@/features/tools/types'

const toolShortcuts: Record<string, ToolType> = {
  v: 'select',
  h: 'hand',
  r: 'rectangle',
  o: 'ellipse',
  l: 'line',
  p: 'polygon',
  n: 'pen',
  b: 'bend',
  s: 'star',
  a: 'arc',
  t: 'text',
  f: 'frame',
  c: 'comment',
}

export function useKeyboardShortcuts() {
  const setTool = useEditorStore((s) => s.setTool)
  const undo = useEditorStore((s) => s.undo)
  const redo = useEditorStore((s) => s.redo)
  const deleteSelectedElements = useEditorStore((s) => s.deleteSelectedElements)
  const selectAll = useEditorStore((s) => s.selectAll)
  const clearSelection = useEditorStore((s) => s.clearSelection)
  const duplicateElement = useEditorStore((s) => s.duplicateElement)
  const groupSelected = useEditorStore((s) => s.groupSelected)
  const ungroupSelected = useEditorStore((s) => s.ungroupSelected)
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const select = useEditorStore((s) => s.select)
  const activePathId = useEditorStore((s) => s.activePathId)
  const cancelPath = useEditorStore((s) => s.cancelPath)
  const finishPath = useEditorStore((s) => s.finishPath)
  const selectedAnchorIndex = useEditorStore((s) => s.selectedAnchorIndex)
  const deleteAnchorPoint = useEditorStore((s) => s.deleteAnchorPoint)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return
      }

      const key = e.key.toLowerCase()
      const isCtrl = e.ctrlKey || e.metaKey

      // Undo: Ctrl+Z
      if (isCtrl && key === 'z' && !e.shiftKey) {
        e.preventDefault()
        undo()
        return
      }

      // Redo: Ctrl+Shift+Z or Ctrl+Y
      if ((isCtrl && key === 'z' && e.shiftKey) || (isCtrl && key === 'y')) {
        e.preventDefault()
        redo()
        return
      }

      // Select all: Ctrl+A
      if (isCtrl && key === 'a') {
        e.preventDefault()
        selectAll()
        return
      }

      // Duplicate: Ctrl+D
      if (isCtrl && key === 'd') {
        e.preventDefault()
        if (selectedIds.length === 1) {
          const newId = duplicateElement(selectedIds[0])
          if (newId) {
            select(newId)
          }
        }
        return
      }

      // Group: Ctrl+G
      if (isCtrl && key === 'g' && !e.shiftKey) {
        e.preventDefault()
        groupSelected()
        return
      }

      // Ungroup: Ctrl+Shift+G
      if (isCtrl && key === 'g' && e.shiftKey) {
        e.preventDefault()
        ungroupSelected()
        return
      }

      // Delete: Delete anchor point or selected elements
      if (key === 'delete' || key === 'backspace') {
        e.preventDefault()
        // If anchor point is selected, delete it
        if (selectedIds.length === 1 && selectedAnchorIndex !== null) {
          deleteAnchorPoint(selectedIds[0], selectedAnchorIndex)
        } else {
          deleteSelectedElements()
        }
        return
      }

      // Escape: Cancel path (if pen tool active) or clear selection
      if (key === 'escape') {
        if (activePathId) {
          e.preventDefault()
          cancelPath()
        } else {
          clearSelection()
        }
        return
      }

      // Enter: Finish path (if pen tool active)
      if (key === 'enter') {
        if (activePathId) {
          e.preventDefault()
          finishPath()
        }
        return
      }

      // Tool shortcuts (only without modifiers)
      if (!isCtrl && !e.altKey && !e.shiftKey) {
        const tool = toolShortcuts[key]
        if (tool) {
          setTool(tool)
          return
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    setTool,
    undo,
    redo,
    deleteSelectedElements,
    selectAll,
    clearSelection,
    duplicateElement,
    groupSelected,
    ungroupSelected,
    selectedIds,
    select,
    activePathId,
    cancelPath,
    finishPath,
    selectedAnchorIndex,
    deleteAnchorPoint,
  ])
}
