import { EditorLayout } from '@/app/layout'
import { useKeyboardShortcuts } from '@/lib/useKeyboardShortcuts'

function App() {
  useKeyboardShortcuts()

  return <EditorLayout />
}

export default App
