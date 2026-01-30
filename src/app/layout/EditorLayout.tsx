import { LeftPanel } from './LeftPanel'
import { RightPanel } from './RightPanel'
import { BottomToolbar } from './BottomToolbar'
import { Canvas } from '@/components/editor/Canvas'

export function EditorLayout() {
  return (
    <div className="h-screen w-screen flex flex-col bg-neutral-100 overflow-hidden">
      {/* Main content area */}
      <div className="flex-1 flex min-h-0">
        {/* Left Panel - Layers */}
        <LeftPanel />

        {/* Canvas */}
        <div className="flex-1 relative">
          <Canvas />
        </div>

        {/* Right Panel - Properties */}
        <RightPanel />
      </div>

      {/* Bottom Toolbar */}
      <BottomToolbar />
    </div>
  )
}
