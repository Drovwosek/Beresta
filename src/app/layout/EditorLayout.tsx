import { useRef } from 'react'
import type Konva from 'konva'
import { LeftPanel } from './LeftPanel'
import { RightPanel } from './RightPanel'
import { BottomToolbar } from './BottomToolbar'
import { Canvas } from '@/components/editor/Canvas'
import { StageProvider } from '@/contexts/StageContext'

export function EditorLayout() {
  const stageRef = useRef<Konva.Stage>(null)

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
        </div>

        {/* Bottom Toolbar */}
        <BottomToolbar />
      </div>
    </StageProvider>
  )
}
