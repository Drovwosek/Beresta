import { useEffect, useRef } from 'react'
import { useEditorStore } from '@/stores'
import {
  Copy,
  Clipboard,
  Trash2,
  CopyPlus,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  ChevronsUp,
  ChevronsDown,
} from 'lucide-react'

interface ContextMenuProps {
  x: number
  y: number
  elementId: string | null
  onClose: () => void
}

export function ContextMenu({ x, y, elementId, onClose }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)
  const elements = useEditorStore((s) => s.elements)
  const deleteElement = useEditorStore((s) => s.deleteElement)
  const duplicateElement = useEditorStore((s) => s.duplicateElement)
  const updateElement = useEditorStore((s) => s.updateElement)
  const copyElements = useEditorStore((s) => s.copyElements)
  const pasteElements = useEditorStore((s) => s.pasteElements)
  const bringForward = useEditorStore((s) => s.bringForward)
  const sendBackward = useEditorStore((s) => s.sendBackward)
  const bringToFront = useEditorStore((s) => s.bringToFront)
  const sendToBack = useEditorStore((s) => s.sendToBack)
  const select = useEditorStore((s) => s.select)
  const clipboard = useEditorStore((s) => s.clipboard)

  const element = elementId ? elements[elementId] : null

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose()
      }
    }

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [onClose])

  if (!element) return null

  const handleAction = (action: () => void) => {
    action()
    onClose()
  }

  return (
    <div
      ref={menuRef}
      className="fixed bg-white rounded-lg shadow-lg border border-neutral-200 py-1 min-w-[200px] z-50"
      style={{ left: x, top: y }}
    >
      {/* Copy */}
      <MenuItem
        icon={<Copy size={16} />}
        label="Копировать"
        shortcut="Ctrl+C"
        onClick={() => handleAction(copyElements)}
      />

      {/* Paste (if clipboard has items) */}
      {clipboard.length > 0 && (
        <MenuItem
          icon={<Clipboard size={16} />}
          label="Вставить"
          shortcut="Ctrl+V"
          onClick={() => handleAction(pasteElements)}
        />
      )}

      {/* Duplicate */}
      <MenuItem
        icon={<CopyPlus size={16} />}
        label="Дублировать"
        shortcut="Ctrl+D"
        onClick={() => handleAction(() => {
          const newId = duplicateElement(element.id)
          if (newId) select(newId)
        })}
      />

      <Divider />

      {/* Lock/Unlock */}
      <MenuItem
        icon={element.locked ? <Unlock size={16} /> : <Lock size={16} />}
        label={element.locked ? 'Разблокировать' : 'Заблокировать'}
        shortcut="Ctrl+Shift+L"
        onClick={() => handleAction(() => updateElement(element.id, { locked: !element.locked }))}
      />

      {/* Show/Hide */}
      <MenuItem
        icon={element.visible ? <EyeOff size={16} /> : <Eye size={16} />}
        label={element.visible ? 'Скрыть' : 'Показать'}
        shortcut="Ctrl+Shift+H"
        onClick={() => handleAction(() => updateElement(element.id, { visible: !element.visible }))}
      />

      <Divider />

      {/* Layer Ordering */}
      <MenuItem
        icon={<ChevronsUp size={16} />}
        label="На передний план"
        shortcut="Ctrl+Shift+]"
        onClick={() => handleAction(() => bringToFront(element.id))}
      />
      <MenuItem
        icon={<ChevronUp size={16} />}
        label="Вперёд"
        shortcut="Ctrl+]"
        onClick={() => handleAction(() => bringForward(element.id))}
      />
      <MenuItem
        icon={<ChevronDown size={16} />}
        label="Назад"
        shortcut="Ctrl+["
        onClick={() => handleAction(() => sendBackward(element.id))}
      />
      <MenuItem
        icon={<ChevronsDown size={16} />}
        label="На задний план"
        shortcut="Ctrl+Shift+["
        onClick={() => handleAction(() => sendToBack(element.id))}
      />

      <Divider />

      {/* Delete */}
      <MenuItem
        icon={<Trash2 size={16} />}
        label="Удалить"
        shortcut="Del"
        onClick={() => handleAction(() => deleteElement(element.id))}
        danger
      />
    </div>
  )
}

interface MenuItemProps {
  icon: React.ReactNode
  label: string
  shortcut?: string
  onClick: () => void
  danger?: boolean
}

function MenuItem({ icon, label, shortcut, onClick, danger }: MenuItemProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
        danger
          ? 'text-red-600 hover:bg-red-50'
          : 'text-neutral-700 hover:bg-neutral-50'
      }`}
    >
      <span className="flex-shrink-0">{icon}</span>
      <span className="flex-1 text-left">{label}</span>
      {shortcut && (
        <span className="text-xs text-neutral-400">{shortcut}</span>
      )}
    </button>
  )
}

function Divider() {
  return <div className="my-1 border-t border-neutral-200" />
}
