import { EditorLayout } from '@/app/layout'
import { useKeyboardShortcuts } from '@/lib/useKeyboardShortcuts'
import { PresentModeWrapper } from '@/components/editor/PresentMode'

function App() {
  useKeyboardShortcuts()

  return (
    <>
      <EditorLayout />
      <PresentModeWrapper />
    </>
  )
}

export default App
