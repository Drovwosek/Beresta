import { useEditorStore } from '@/stores'
import { cn } from '@/lib/utils'
import type { ToolType } from '@/features/tools/types'
import { ExportMenu } from '@/components/editor/ExportMenu'
import {
  MousePointer2,
  Hand,
  Square,
  Circle,
  Minus,
  Pentagon,
  Star,
  PieChart,
  Type,
  Frame,
  MessageSquare,
  Pen,
  Spline,
  ZoomIn,
  ZoomOut,
  Undo2,
  Redo2,
  History,
  Grid,
  Magnet,
  Crosshair,
  HelpCircle,
} from 'lucide-react'

interface ToolButton {
  tool: ToolType
  icon: React.ReactNode
  label: string
  shortcut: string
}

const tools: ToolButton[] = [
  { tool: 'select', icon: <MousePointer2 size={20} />, label: 'Выбор', shortcut: 'V' },
  { tool: 'hand', icon: <Hand size={20} />, label: 'Рука', shortcut: 'H' },
  { tool: 'frame', icon: <Frame size={20} />, label: 'Фрейм', shortcut: 'F' },
  { tool: 'rectangle', icon: <Square size={20} />, label: 'Прямоугольник', shortcut: 'R' },
  { tool: 'ellipse', icon: <Circle size={20} />, label: 'Эллипс', shortcut: 'O' },
  { tool: 'line', icon: <Minus size={20} />, label: 'Линия', shortcut: 'L' },
  { tool: 'polygon', icon: <Pentagon size={20} />, label: 'Полигон', shortcut: 'P' },
  { tool: 'pen', icon: <Pen size={20} />, label: 'Перо', shortcut: 'N' },
  { tool: 'bend', icon: <Spline size={20} />, label: 'Изгиб', shortcut: 'B' },
  { tool: 'star', icon: <Star size={20} />, label: 'Звезда', shortcut: 'S' },
  { tool: 'arc', icon: <PieChart size={20} />, label: 'Дуга', shortcut: 'A' },
  { tool: 'text', icon: <Type size={20} />, label: 'Текст', shortcut: 'T' },
  { tool: 'comment', icon: <MessageSquare size={20} />, label: 'Комментарий', shortcut: 'C' },
]

interface BottomToolbarProps {
  onToggleComments: () => void
  onToggleVersionHistory: () => void
  onToggleShortcutsHelp: () => void
}

export function BottomToolbar({ onToggleComments, onToggleVersionHistory, onToggleShortcutsHelp }: BottomToolbarProps) {
  const currentTool = useEditorStore((s) => s.currentTool)
  const setTool = useEditorStore((s) => s.setTool)
  const zoom = useEditorStore((s) => s.zoom)
  const zoomIn = useEditorStore((s) => s.zoomIn)
  const zoomOut = useEditorStore((s) => s.zoomOut)
  const undo = useEditorStore((s) => s.undo)
  const redo = useEditorStore((s) => s.redo)
  const canUndo = useEditorStore((s) => s.canUndo)
  const canRedo = useEditorStore((s) => s.canRedo)
  const showGrid = useEditorStore((s) => s.showGrid)
  const toggleGrid = useEditorStore((s) => s.toggleGrid)
  const snapToGrid = useEditorStore((s) => s.snapToGrid)
  const toggleSnapToGrid = useEditorStore((s) => s.toggleSnapToGrid)
  const snapToGuides = useEditorStore((s) => s.snapToGuides)
  const toggleSnapToGuides = useEditorStore((s) => s.toggleSnapToGuides)

  return (
    <div className="h-16 bg-white border-t border-neutral-200 flex items-center justify-center px-4 gap-4">
      {/* Undo/Redo */}
      <div className="flex items-center gap-1">
        <ToolbarButton
          icon={<Undo2 size={18} />}
          label="Отменить (Ctrl+Z)"
          onClick={undo}
          disabled={!canUndo()}
        />
        <ToolbarButton
          icon={<Redo2 size={18} />}
          label="Повторить (Ctrl+Shift+Z)"
          onClick={redo}
          disabled={!canRedo()}
        />
      </div>

      <div className="w-px h-8 bg-neutral-200" />

      {/* Tools */}
      <div className="flex items-center gap-1 bg-neutral-100 rounded-lg p-1">
        {tools.map(({ tool, icon, label, shortcut }) => (
          <button
            key={tool}
            onClick={() => setTool(tool)}
            className={cn(
              'p-2.5 rounded-md transition-colors relative group',
              currentTool === tool
                ? 'bg-white shadow-sm text-neutral-900'
                : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'
            )}
            title={`${label} (${shortcut})`}
          >
            {icon}
            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-neutral-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
              {label} ({shortcut})
            </div>
          </button>
        ))}
      </div>

      <div className="w-px h-8 bg-neutral-200" />

      {/* Zoom controls */}
      <div className="flex items-center gap-1">
        <ToolbarButton
          icon={<ZoomOut size={18} />}
          label="Уменьшить"
          onClick={zoomOut}
        />
        <span className="text-sm text-neutral-600 min-w-[50px] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <ToolbarButton
          icon={<ZoomIn size={18} />}
          label="Увеличить"
          onClick={zoomIn}
        />
      </div>

      <div className="w-px h-8 bg-neutral-200" />

      {/* Export */}
      <ExportMenu />

      <div className="w-px h-8 bg-neutral-200" />

      {/* Grid Toggle */}
      <ToolbarButton
        icon={<Grid size={18} />}
        label={`${showGrid ? 'Скрыть' : 'Показать'} сетку (Ctrl+')`}
        onClick={toggleGrid}
        active={showGrid}
      />

      {/* Snap to Grid Toggle */}
      <ToolbarButton
        icon={<Magnet size={18} />}
        label={`${snapToGrid ? 'Отключить' : 'Включить'} привязку к сетке (Ctrl+Shift+')`}
        onClick={toggleSnapToGrid}
        active={snapToGrid}
      />

      {/* Snap to Guides Toggle */}
      <ToolbarButton
        icon={<Crosshair size={18} />}
        label={`${snapToGuides ? 'Отключить' : 'Включить'} привязку к направляющим (Ctrl+Shift+;)`}
        onClick={toggleSnapToGuides}
        active={snapToGuides}
      />

      <div className="w-px h-8 bg-neutral-200" />

      {/* Comments Panel Toggle */}
      <ToolbarButton
        icon={<MessageSquare size={18} />}
        label="Показать панель комментариев"
        onClick={onToggleComments}
      />

      {/* Version History Toggle */}
      <ToolbarButton
        icon={<History size={18} />}
        label="Показать историю версий"
        onClick={onToggleVersionHistory}
      />

      {/* Keyboard Shortcuts Help */}
      <ToolbarButton
        icon={<HelpCircle size={18} />}
        label="Горячие клавиши (Ctrl+/)"
        onClick={onToggleShortcutsHelp}
      />
    </div>
  )
}

interface ToolbarButtonProps {
  icon: React.ReactNode
  label: string
  onClick: () => void
  disabled?: boolean
  active?: boolean
}

function ToolbarButton({ icon, label, onClick, disabled, active }: ToolbarButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'p-2 rounded-md transition-colors',
        active
          ? 'bg-blue-100 text-blue-600 hover:bg-blue-200'
          : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100',
        disabled && 'opacity-40 cursor-not-allowed hover:bg-transparent'
      )}
      title={label}
    >
      {icon}
    </button>
  )
}
