import { useRef, useState, useEffect } from 'react'
import type Konva from 'konva'
import { LeftPanel } from './LeftPanel'
import { RightPanel } from './RightPanel'
import { BottomToolbar } from './BottomToolbar'
import { Canvas } from '@/components/editor/Canvas'
import { CommentsPanel } from '@/components/editor/CommentsPanel'
import { VersionHistoryPanel } from '@/components/editor/VersionHistoryPanel'
import { AutosaveIndicator } from '@/components/editor/AutosaveIndicator'
import { KeyboardShortcutsHelp } from '@/components/editor/KeyboardShortcutsHelp'
import { Toast } from '@/components/ui/Toast'
import { StageProvider } from '@/contexts/StageContext'
import { useAutosave } from '@/hooks/useAutosave'
import { useEditorStore } from '@/stores'

export function EditorLayout() {
  const stageRef = useRef<Konva.Stage>(null)
  const [isCommentsPanelOpen, setIsCommentsPanelOpen] = useState(false)
  const [isVersionHistoryOpen, setIsVersionHistoryOpen] = useState(false)
  const [isShortcutsHelpOpen, setIsShortcutsHelpOpen] = useState(false)
  const uiVisible = useEditorStore((s) => s.uiVisible)
  const toastMessage = useEditorStore((s) => s.toastMessage)
  const clearToast = useEditorStore((s) => s.clearToast)

  // Enable autosave
  useAutosave()

  // Listen for keyboard shortcuts help toggle
  useEffect(() => {
    const handleToggleShortcutsHelp = () => {
      setIsShortcutsHelpOpen((prev) => !prev)
    }

    window.addEventListener('toggle-shortcuts-help', handleToggleShortcutsHelp)
    return () => window.removeEventListener('toggle-shortcuts-help', handleToggleShortcutsHelp)
  }, [])

  return (
    <StageProvider stageRef={stageRef}>
      <div className="h-screen w-screen flex flex-col bg-neutral-100 overflow-hidden">
        {/* Autosave Indicator (top-right) */}
        <div className="absolute top-4 right-4 z-10">
          <AutosaveIndicator />
        </div>

        {/* Main content area */}
        <div className="flex-1 flex min-h-0">
          {/* Left Panel - Layers */}
          {uiVisible && <LeftPanel />}

          {/* Canvas */}
          <div className="flex-1 relative">
            <Canvas stageRef={stageRef} />
          </div>

          {/* Right Panel - Properties */}
          {uiVisible && <RightPanel />}

          {/* Comments Panel */}
          {uiVisible && (
            <CommentsPanel
              isOpen={isCommentsPanelOpen}
              onClose={() => setIsCommentsPanelOpen(false)}
            />
          )}

          {/* Version History Panel */}
          {uiVisible && (
            <VersionHistoryPanel
              isOpen={isVersionHistoryOpen}
              onClose={() => setIsVersionHistoryOpen(false)}
            />
          )}
        </div>

        {/* Bottom Toolbar */}
        {uiVisible && (
          <BottomToolbar
            onToggleComments={() => setIsCommentsPanelOpen(!isCommentsPanelOpen)}
            onToggleVersionHistory={() => setIsVersionHistoryOpen(!isVersionHistoryOpen)}
            onToggleShortcutsHelp={() => setIsShortcutsHelpOpen(!isShortcutsHelpOpen)}
          />
        )}

        {/* Keyboard Shortcuts Help Modal */}
        <KeyboardShortcutsHelp
          isOpen={isShortcutsHelpOpen}
          onClose={() => setIsShortcutsHelpOpen(false)}
        />

        {/* Toast Notification */}
        {toastMessage && (
          <Toast message={toastMessage} onClose={clearToast} />
        )}
      </div>
    </StageProvider>
  )
}
