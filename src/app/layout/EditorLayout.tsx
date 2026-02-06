import { useRef, useState } from 'react'
import type Konva from 'konva'
import { LeftPanel } from './LeftPanel'
import { RightPanel } from './RightPanel'
import { BottomToolbar } from './BottomToolbar'
import { Canvas } from '@/components/editor/Canvas'
import { CommentsPanel } from '@/components/editor/CommentsPanel'
import { StageProvider } from '@/contexts/StageContext'

export function EditorLayout() {
  const stageRef = useRef<Konva.Stage>(null)
  const [isCommentsPanelOpen, setIsCommentsPanelOpen] = useState(false)

  return (
    <StageProvider stageRef={stageRef}>
      <div className="h-screen w-screen flex flex-col bg-neutral-100 overflow-hidden">
        {/* Main content area */}
        <div className="flex-1 flex min-h-0">
          {/* Left Panel - Layers */}
          <LeftPanel />

          {/* Canvas */}
          <div className="flex-1 relative">
            <Canvas stageRef={stageRef} />
          </div>

          {/* Right Panel - Properties */}
          <RightPanel />

          {/* Comments Panel */}
          <CommentsPanel
            isOpen={isCommentsPanelOpen}
            onClose={() => setIsCommentsPanelOpen(false)}
          />
        </div>

        {/* Bottom Toolbar */}
        <BottomToolbar onToggleComments={() => setIsCommentsPanelOpen(!isCommentsPanelOpen)} />
      </div>
    </StageProvider>
  )
}
