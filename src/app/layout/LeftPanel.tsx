import { useState, useMemo, useEffect } from 'react'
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
  Layers,
  LayoutGrid,
  Pen,
  Star,
  PieChart,
  Component,
  Palette,
  Search,
  X,
  Variable,
} from 'lucide-react'
import type { ElementType } from '@/features/elements/types'
import { FramePresetsPanel } from '@/components/editor/FramePresetsPanel'
import { StylesPanel } from '@/components/editor/StylesPanel'
import { VariablesPanel } from '@/components/editor/VariablesPanel'

const elementIcons: Record<ElementType, React.ReactNode> = {
  rectangle: <Square size={14} />,
  ellipse: <Circle size={14} />,
  line: <Minus size={14} />,
  polygon: <Square size={14} />,
  star: <Star size={14} />,
  arc: <PieChart size={14} />,
  text: <Type size={14} />,
  frame: <Frame size={14} />,
  image: <Image size={14} />,
  group: <Frame size={14} />,
  path: <Pen size={14} />,
  component: <Component size={14} className="text-purple-600" />,
  instance: <Component size={14} className="text-purple-400" />,
  'component-set': <LayoutGrid size={14} className="text-purple-600" />,
}

export function LeftPanel() {
  const [activeTab, setActiveTab] = useState<'layers' | 'presets' | 'styles' | 'variables'>('layers')
  const [searchQuery, setSearchQuery] = useState('')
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

  // Filter elements by search query
  const filteredElements = useMemo(() => {
    if (!searchQuery.trim()) return rootElements

    const query = searchQuery.toLowerCase()

    // Recursively check if element or any child matches
    const matchesQuery = (elementId: string): boolean => {
      const element = elements[elementId]
      if (!element) return false

      // Check if name matches
      if (element.name.toLowerCase().includes(query)) return true

      // Check children
      const children = Object.values(elements).filter((el) => el.parentId === elementId)
      return children.some((child) => matchesQuery(child.id))
    }

    return rootElements.filter((el) => matchesQuery(el.id))
  }, [rootElements, searchQuery, elements])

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

      {/* Tabs */}
      <div className="flex border-b border-neutral-200">
        <button
          onClick={() => setActiveTab('layers')}
          className={cn(
            'flex-1 flex items-center justify-center gap-1 px-2 py-2 text-xs transition-colors',
            activeTab === 'layers'
              ? 'bg-white text-blue-600 border-b-2 border-blue-600'
              : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
          )}
        >
          <Layers className="w-4 h-4" />
          <span>Слои</span>
        </button>
        <button
          onClick={() => setActiveTab('presets')}
          className={cn(
            'flex-1 flex items-center justify-center gap-1 px-2 py-2 text-xs transition-colors',
            activeTab === 'presets'
              ? 'bg-white text-blue-600 border-b-2 border-blue-600'
              : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
          )}
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Пресеты</span>
        </button>
        <button
          onClick={() => setActiveTab('styles')}
          className={cn(
            'flex-1 flex items-center justify-center gap-1 px-2 py-2 text-xs transition-colors',
            activeTab === 'styles'
              ? 'bg-white text-blue-600 border-b-2 border-blue-600'
              : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
          )}
        >
          <Palette className="w-4 h-4" />
          <span>Стили</span>
        </button>
        <button
          onClick={() => setActiveTab('variables')}
          className={cn(
            'flex-1 flex items-center justify-center gap-1 px-2 py-2 text-xs transition-colors',
            activeTab === 'variables'
              ? 'bg-white text-blue-600 border-b-2 border-blue-600'
              : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
          )}
        >
          <Variable className="w-4 h-4" />
          <span>Токены</span>
        </button>
      </div>

      {/* Content */}
      {activeTab === 'layers' && (
        <>
          {/* Search field */}
          <div className="p-2 border-b border-neutral-200">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск слоёв..."
                className="w-full pl-7 pr-7 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Layers list */}
          <div className="flex-1 overflow-y-auto">
            {filteredElements.length === 0 ? (
              <div className="p-4 text-center text-sm text-neutral-400">
                {searchQuery ? 'Ничего не найдено' : 'Нет элементов'}
              </div>
            ) : (
              <div className="py-1">
                {filteredElements.map((element) => (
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
                  onRename={(id, newName) => updateElement(id, { name: newName })}
                />
              ))}
            </div>
          )}
          </div>
        </>
      )}
      {activeTab === 'presets' && <FramePresetsPanel />}
      {activeTab === 'styles' && <StylesPanel />}
      {activeTab === 'variables' && <VariablesPanel />}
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
  onRename: (id: string, newName: string) => void
}

function LayerItem({
  element,
  isSelected,
  onSelect,
  onToggleVisibility,
  onToggleLock,
  onRename,
}: LayerItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedName, setEditedName] = useState(element.name)

  // Listen for F2 rename event
  useEffect(() => {
    const handleRenameEvent = (e: Event) => {
      const customEvent = e as CustomEvent
      if (customEvent.detail?.id === element.id) {
        setIsEditing(true)
        setEditedName(element.name)
      }
    }

    window.addEventListener('rename-element', handleRenameEvent)
    return () => window.removeEventListener('rename-element', handleRenameEvent)
  }, [element.id, element.name])

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsEditing(true)
    setEditedName(element.name)
  }

  const handleSaveName = () => {
    if (editedName.trim() && editedName !== element.name) {
      onRename(element.id, editedName.trim())
    }
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveName()
    } else if (e.key === 'Escape') {
      setIsEditing(false)
      setEditedName(element.name)
    }
  }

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
      {isEditing ? (
        <input
          type="text"
          value={editedName}
          onChange={(e) => setEditedName(e.target.value)}
          onBlur={handleSaveName}
          onKeyDown={handleKeyDown}
          autoFocus
          className={cn(
            'flex-1 text-sm px-1 py-0 border border-blue-500 rounded',
            'focus:outline-none focus:border-blue-600'
          )}
          onClick={(e) => e.stopPropagation()}
        />
      ) : (
        <span
          className={cn(
            'flex-1 text-sm truncate',
            !element.visible && 'opacity-50',
            isSelected ? 'text-blue-700' : 'text-neutral-700'
          )}
          onDoubleClick={handleDoubleClick}
        >
          {element.name}
        </span>
      )}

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
