import { useEffect } from 'react'
import { useEditorStore } from '@/stores'
import type { ToolType } from '@/features/tools/types'
import { snapToGrid as snapValue, snapToGuides as snapToGuidesUtil } from '@/lib/utils'

const toolShortcuts: Record<string, ToolType> = {
  v: 'select',
  h: 'hand',
  r: 'rectangle',
  o: 'ellipse',
  l: 'line',
  y: 'polygon',  // Changed from 'p' to 'y' since 'p' is for Present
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
  const currentTool = useEditorStore((s) => s.currentTool)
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
  const selectMultiple = useEditorStore((s) => s.selectMultiple)
  const activePathId = useEditorStore((s) => s.activePathId)
  const cancelPath = useEditorStore((s) => s.cancelPath)
  const finishPath = useEditorStore((s) => s.finishPath)
  const selectedAnchorIndex = useEditorStore((s) => s.selectedAnchorIndex)
  const deleteAnchorPoint = useEditorStore((s) => s.deleteAnchorPoint)
  const createComponent = useEditorStore((s) => s.createComponent)
  const elements = useEditorStore((s) => s.elements)
  const detachInstance = useEditorStore((s) => s.detachInstance)
  const copyStyles = useEditorStore((s) => s.copyStyles)
  const pasteStyles = useEditorStore((s) => s.pasteStyles)
  const togglePrototypeMode = useEditorStore((s) => s.togglePrototypeMode)
  const startPresentation = useEditorStore((s) => s.startPresentation)
  const presentMode = useEditorStore((s) => s.presentMode)
  const zoomIn = useEditorStore((s) => s.zoomIn)
  const zoomOut = useEditorStore((s) => s.zoomOut)
  const setZoom = useEditorStore((s) => s.setZoom)
  const zoomToFit = useEditorStore((s) => s.zoomToFit)
  const zoomToSelection = useEditorStore((s) => s.zoomToSelection)
  const navigateToNextFrame = useEditorStore((s) => s.navigateToNextFrame)
  const navigateToPreviousFrame = useEditorStore((s) => s.navigateToPreviousFrame)
  const updateElement = useEditorStore((s) => s.updateElement)
  const bringForward = useEditorStore((s) => s.bringForward)
  const sendBackward = useEditorStore((s) => s.sendBackward)
  const bringToFront = useEditorStore((s) => s.bringToFront)
  const sendToBack = useEditorStore((s) => s.sendToBack)
  const toggleUI = useEditorStore((s) => s.toggleUI)
  const toggleRulers = useEditorStore((s) => s.toggleRulers)
  const toggleGrid = useEditorStore((s) => s.toggleGrid)
  const toggleSnapToGrid = useEditorStore((s) => s.toggleSnapToGrid)
  const toggleSnapToGuides = useEditorStore((s) => s.toggleSnapToGuides)
  const snapToGrid = useEditorStore((s) => s.snapToGrid)
  const snapToGuides = useEditorStore((s) => s.snapToGuides)
  const gridSize = useEditorStore((s) => s.gridSize)
  const guides = useEditorStore((s) => s.guides)
  const setSnapLine = useEditorStore((s) => s.setSnapLine)
  const setAltPressed = useEditorStore((s) => s.setAltPressed)
  const copyElements = useEditorStore((s) => s.copyElements)
  const pasteElements = useEditorStore((s) => s.pasteElements)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Track Alt key for measurements
      if (e.altKey) {
        setAltPressed(true)
      }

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
        if (selectedIds.length > 0) {
          const newIds: string[] = []
          selectedIds.forEach((id) => {
            const newId = duplicateElement(id)
            if (newId) {
              newIds.push(newId)
            }
          })

          // Select duplicated elements
          if (newIds.length === 1) {
            select(newIds[0])
          } else if (newIds.length > 1) {
            selectMultiple(newIds)
          }
        }
        return
      }

      // Copy: Ctrl+C (without Alt - Ctrl+Alt+C is for Copy Styles)
      if (isCtrl && key === 'c' && !e.altKey) {
        e.preventDefault()
        copyElements()
        return
      }

      // Paste: Ctrl+V (without Alt - Ctrl+Alt+V is for Paste Styles)
      if (isCtrl && key === 'v' && !e.altKey) {
        e.preventDefault()
        pasteElements()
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

      // Toggle Lock: Ctrl+Shift+L
      if (isCtrl && e.shiftKey && key === 'l') {
        e.preventDefault()
        selectedIds.forEach((id) => {
          const element = elements[id]
          if (element) {
            updateElement(id, { locked: !element.locked })
          }
        })
        return
      }

      // Toggle Visibility: Ctrl+Shift+H
      if (isCtrl && e.shiftKey && key === 'h') {
        e.preventDefault()
        selectedIds.forEach((id) => {
          const element = elements[id]
          if (element) {
            updateElement(id, { visible: !element.visible })
          }
        })
        return
      }

      // Create Component: Ctrl+Alt+K
      if (isCtrl && e.altKey && key === 'k') {
        e.preventDefault()
        createComponent()
        return
      }

      // Detach Instance: Ctrl+Shift+K
      if (isCtrl && e.shiftKey && key === 'k') {
        e.preventDefault()
        if (selectedIds.length === 1) {
          const element = elements[selectedIds[0]]
          if (element && element.type === 'instance') {
            detachInstance(selectedIds[0])
          }
        }
        return
      }

      // Copy Styles: Ctrl+Alt+C
      if (isCtrl && e.altKey && key === 'c') {
        e.preventDefault()
        if (selectedIds.length === 1) {
          copyStyles(selectedIds[0])
        }
        return
      }

      // Paste Styles: Ctrl+Alt+V
      if (isCtrl && e.altKey && key === 'v') {
        e.preventDefault()
        if (selectedIds.length > 0) {
          pasteStyles(selectedIds)
        }
        return
      }

      // Arrow Keys: Move selected elements
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        // Only if elements are selected and not editing path
        if (selectedIds.length > 0 && !activePathId && selectedAnchorIndex === null) {
          e.preventDefault()

          // Shift modifier = 10px, otherwise 1px
          const step = e.shiftKey ? 10 : 1

          // Calculate offset
          let dx = 0
          let dy = 0
          if (key === 'arrowleft') dx = -step
          if (key === 'arrowright') dx = step
          if (key === 'arrowup') dy = -step
          if (key === 'arrowdown') dy = step

          // Move all selected elements
          selectedIds.forEach((id) => {
            const element = elements[id]
            if (element && !element.locked) {
              let newX = element.x + dx
              let newY = element.y + dy

              // Snap to guides (priority over grid)
              if (snapToGuides && guides.length > 0) {
                const snapped = snapToGuidesUtil(
                  { x: newX, y: newY, width: element.width, height: element.height },
                  guides,
                  5 // threshold
                )
                newX = snapped.x
                newY = snapped.y

                // Show snap indicator if snapped
                if (snapped.snappedGuide) {
                  setSnapLine(snapped.snappedGuide.type, snapped.snappedGuide.position)
                }
              }
              // Snap to grid if enabled (and not snapped to guides)
              else if (snapToGrid) {
                newX = snapValue(newX, gridSize)
                newY = snapValue(newY, gridSize)
              }

              updateElement(id, {
                x: newX,
                y: newY,
              })
            }
          })

          return
        }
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

      // Enter: Finish path (if pen tool active) or Select Parent
      if (key === 'enter') {
        if (activePathId) {
          e.preventDefault()
          finishPath()
        } else if (selectedIds.length === 1) {
          // Select parent element
          const element = elements[selectedIds[0]]
          if (element && element.parentId) {
            e.preventDefault()
            select(element.parentId)
          }
        }
        return
      }

      // Tab: Select next sibling
      if (key === 'tab' && !isCtrl && !e.altKey) {
        if (selectedIds.length === 1) {
          e.preventDefault()
          const element = elements[selectedIds[0]]
          if (element) {
            // Get siblings (same parent)
            const siblings = Object.values(elements)
              .filter((el) => el.parentId === element.parentId)
              .sort((a, b) => a.order - b.order)

            const currentIndex = siblings.findIndex((el) => el.id === selectedIds[0])
            if (currentIndex !== -1) {
              const nextIndex = e.shiftKey
                ? (currentIndex - 1 + siblings.length) % siblings.length  // Shift+Tab: previous
                : (currentIndex + 1) % siblings.length  // Tab: next
              select(siblings[nextIndex].id)
            }
          }
        }
        return
      }

      // Present: P (without modifiers, but not in present mode)
      if (!isCtrl && !e.altKey && !e.shiftKey && key === 'p' && !presentMode) {
        // Check if we have frames to present
        e.preventDefault()
        startPresentation()
        return
      }

      // Toggle Prototype Mode: Shift+P
      if (!isCtrl && !e.altKey && e.shiftKey && key === 'p') {
        e.preventDefault()
        togglePrototypeMode()
        return
      }

      // Zoom In: Ctrl/Cmd + = or Ctrl/Cmd + +
      if (isCtrl && (key === '=' || key === '+')) {
        e.preventDefault()
        zoomIn()
        return
      }

      // Zoom Out: Ctrl/Cmd + -
      if (isCtrl && key === '-') {
        e.preventDefault()
        zoomOut()
        return
      }

      // Reset Zoom to 100%: Ctrl/Cmd + 0
      if (isCtrl && !e.shiftKey && key === '0') {
        e.preventDefault()
        setZoom(1)
        return
      }

      // Zoom to 50%: Ctrl/Cmd + Shift + 0
      if (isCtrl && e.shiftKey && key === '0') {
        e.preventDefault()
        setZoom(0.5)
        return
      }

      // Zoom to Fit: Ctrl/Cmd + 1
      if (isCtrl && !e.shiftKey && key === '1') {
        e.preventDefault()
        zoomToFit()
        return
      }

      // Zoom to 200%: Ctrl/Cmd + Shift + 1
      if (isCtrl && e.shiftKey && key === '1') {
        e.preventDefault()
        setZoom(2)
        return
      }

      // Zoom to Selection: Ctrl/Cmd + 2
      if (isCtrl && key === '2') {
        e.preventDefault()
        zoomToSelection()
        return
      }

      // Bring Forward: Ctrl/Cmd + ]
      if (isCtrl && !e.shiftKey && key === ']') {
        e.preventDefault()
        if (selectedIds.length === 1) {
          bringForward(selectedIds[0])
        }
        return
      }

      // Send Backward: Ctrl/Cmd + [
      if (isCtrl && !e.shiftKey && key === '[') {
        e.preventDefault()
        if (selectedIds.length === 1) {
          sendBackward(selectedIds[0])
        }
        return
      }

      // Bring to Front: Ctrl/Cmd + Shift + ]
      if (isCtrl && e.shiftKey && key === ']') {
        e.preventDefault()
        if (selectedIds.length === 1) {
          bringToFront(selectedIds[0])
        }
        return
      }

      // Send to Back: Ctrl/Cmd + Shift + [
      if (isCtrl && e.shiftKey && key === '[') {
        e.preventDefault()
        if (selectedIds.length === 1) {
          sendToBack(selectedIds[0])
        }
        return
      }

      // Toggle Rulers: Ctrl/Cmd + R
      if (isCtrl && key === 'r') {
        e.preventDefault()
        toggleRulers()
        return
      }

      // Toggle Grid: Ctrl/Cmd + '
      if (isCtrl && !e.shiftKey && key === "'") {
        e.preventDefault()
        toggleGrid()
        return
      }

      // Toggle Snap to Grid: Ctrl/Cmd + Shift + '
      if (isCtrl && e.shiftKey && key === "'") {
        e.preventDefault()
        toggleSnapToGrid()
        return
      }

      // Toggle Snap to Guides: Ctrl/Cmd + Shift + ;
      if (isCtrl && e.shiftKey && key === ';') {
        e.preventDefault()
        toggleSnapToGuides()
        return
      }

      // Navigate to Next Frame: Page Down
      if (key === 'pagedown') {
        e.preventDefault()
        navigateToNextFrame()
        return
      }

      // Navigate to Previous Frame: Page Up
      if (key === 'pageup') {
        e.preventDefault()
        navigateToPreviousFrame()
        return
      }

      // Rename selected element: F2
      if (key === 'f2' && !isCtrl && !e.altKey && !e.shiftKey) {
        e.preventDefault()
        if (selectedIds.length === 1) {
          // Trigger rename mode for the selected element
          // This will be handled by the LayerItem component
          const event = new CustomEvent('rename-element', { detail: { id: selectedIds[0] } })
          window.dispatchEvent(event)
        }
        return
      }

      // Toggle UI visibility: Ctrl/Cmd + \
      if (isCtrl && key === '\\') {
        e.preventDefault()
        toggleUI()
        return
      }

      // Keyboard Shortcuts Help: Ctrl/Cmd + /
      if (isCtrl && key === '/') {
        e.preventDefault()
        // Dispatch custom event to open shortcuts help
        const event = new CustomEvent('toggle-shortcuts-help')
        window.dispatchEvent(event)
        return
      }

      // Opacity shortcuts: 0-9 (only in select mode with selected elements)
      if (!isCtrl && !e.altKey && !e.shiftKey && currentTool === 'select' && selectedIds.length > 0) {
        const numKey = parseInt(key)
        if (!isNaN(numKey) && numKey >= 0 && numKey <= 9) {
          e.preventDefault()
          // 0 = 0%, 1 = 10%, 2 = 20%, ..., 9 = 90%
          const opacity = numKey / 10
          selectedIds.forEach((id) => {
            updateElement(id, { opacity })
          })
          return
        }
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

    const handleKeyUp = (e: KeyboardEvent) => {
      // Track Alt key release for measurements
      if (!e.altKey) {
        setAltPressed(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [
    setTool,
    currentTool,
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
    selectMultiple,
    activePathId,
    cancelPath,
    finishPath,
    selectedAnchorIndex,
    deleteAnchorPoint,
    createComponent,
    elements,
    detachInstance,
    copyStyles,
    pasteStyles,
    togglePrototypeMode,
    startPresentation,
    presentMode,
    zoomIn,
    zoomOut,
    setZoom,
    zoomToFit,
    zoomToSelection,
    navigateToNextFrame,
    navigateToPreviousFrame,
    updateElement,
    bringForward,
    sendBackward,
    bringToFront,
    sendToBack,
    toggleUI,
    toggleRulers,
    toggleGrid,
    toggleSnapToGrid,
    toggleSnapToGuides,
    snapToGrid,
    snapToGuides,
    gridSize,
    guides,
    setSnapLine,
    setAltPressed,
    copyElements,
    pasteElements,
  ])
}
