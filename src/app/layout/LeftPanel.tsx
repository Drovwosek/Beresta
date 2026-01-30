import { useEditorStore } from '@/stores'
import { cn } from '@/lib/utils'
import {
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Square,
  Circle,
  Type,
  Frame,
  Image,
  Minus,
} from 'lucide-react'
import type { ElementType } from '@/features/elements/types'

const elementIcons: Record<ElementType, React.ReactNode> = {
  rectangle: <Square size={14} />,
  ellipse: <Circle size={14} />,
  line: <Minus size={14} />,
  polygon: <Square size={14} />,
  text: <Type size={14} />,
  frame: <Frame size={14} />,
  image: <Image size={14} />,
  group: <Frame size={14} />,
}

export function LeftPanel() {
  const documentName = useEditorStore((s) => s.documentName)
  const setDocumentName = useEditorStore((s) => s.setDocumentName)
  const elements = useEditorStore((s) => s.elements)
  const rootElementIds = useEditorStore((s) => s.rootElementIds)
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const select = useEditorStore((s) => s.select)
  const toggleSelection = useEditorStore((s) => s.toggleSelection)
  const updateElement = useEditorStore((s) => s.updateElement)

  // Get root elements sorted by order (reversed for visual top = highest z-index)
  const rootElements = rootElementIds
    .map((id) => elements[id])
    .filter(Boolean)
    .sort((a, b) => b.order - a.order)

  const handleSelect = (id: string, e: React.MouseEvent) => {
    if (e.shiftKey || e.ctrlKey || e.metaKey) {
      toggleSelection(id)
    } else {
      select(id)
    }
  }

  return (
    <div className="w-[280px] bg-white border-r border-neutral-200 flex flex-col">
      {/* Document name */}
      <div className="p-3 border-b border-neutral-200">
        <input
          type="text"
          value={documentName}
          onChange={(e) => setDocumentName(e.target.value)}
          className="w-full px-2 py-1 text-sm font-medium bg-transparent border border-transparent rounded hover:border-neutral-200 focus:border-blue-500 focus:outline-none"
        />
      </div>

      {/* Layers header */}
      <div className="px-3 py-2 border-b border-neutral-100">
        <span className="text-xs font-medium text-neutral-500 uppercase tracking-wide">
          Слои
        </span>
      </div>

      {/* Layers list */}
      <div className="flex-1 overflow-y-auto">
        {rootElements.length === 0 ? (
          <div className="p-4 text-center text-sm text-neutral-400">
            Нет элементов
          </div>
        ) : (
          <div className="py-1">
            {rootElements.map((element) => (
              <LayerItem
                key={element.id}
                element={element}
                isSelected={selectedIds.includes(element.id)}
                onSelect={handleSelect}
                onToggleVisibility={() =>
                  updateElement(element.id, { visible: !element.visible })
                }
                onToggleLock={() =>
                  updateElement(element.id, { locked: !element.locked })
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

interface LayerItemProps {
  element: {
    id: string
    name: string
    type: ElementType
    visible: boolean
    locked: boolean
  }
  isSelected: boolean
  onSelect: (id: string, e: React.MouseEvent) => void
  onToggleVisibility: () => void
  onToggleLock: () => void
}

function LayerItem({
  element,
  isSelected,
  onSelect,
  onToggleVisibility,
  onToggleLock,
}: LayerItemProps) {
  return (
    <div
      className={cn(
        'group flex items-center gap-2 px-3 py-1.5 cursor-pointer',
        'hover:bg-neutral-50',
        isSelected && 'bg-blue-50 hover:bg-blue-50'
      )}
      onClick={(e) => onSelect(element.id, e)}
    >
      {/* Element icon */}
      <span className={cn('text-neutral-400', isSelected && 'text-blue-600')}>
        {elementIcons[element.type]}
      </span>

      {/* Element name */}
      <span
        className={cn(
          'flex-1 text-sm truncate',
          !element.visible && 'opacity-50',
          isSelected ? 'text-blue-700' : 'text-neutral-700'
        )}
      >
        {element.name}
      </span>

      {/* Visibility toggle */}
      <button
        className={cn(
          'p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity',
          'hover:bg-neutral-100',
          !element.visible && 'opacity-100 text-neutral-400'
        )}
        onClick={(e) => {
          e.stopPropagation()
          onToggleVisibility()
        }}
      >
        {element.visible ? <Eye size={14} /> : <EyeOff size={14} />}
      </button>

      {/* Lock toggle */}
      <button
        className={cn(
          'p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity',
          'hover:bg-neutral-100',
          element.locked && 'opacity-100 text-neutral-400'
        )}
        onClick={(e) => {
          e.stopPropagation()
          onToggleLock()
        }}
      >
        {element.locked ? <Lock size={14} /> : <Unlock size={14} />}
      </button>
    </div>
  )
}
