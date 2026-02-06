import { useEffect } from 'react'
import { X } from 'lucide-react'

interface KeyboardShortcutsHelpProps {
  isOpen: boolean
  onClose: () => void
}

interface Shortcut {
  keys: string
  description: string
}

interface ShortcutCategory {
  title: string
  shortcuts: Shortcut[]
}

const shortcuts: ShortcutCategory[] = [
  {
    title: 'Инструменты',
    shortcuts: [
      { keys: 'V', description: 'Выбор (Select)' },
      { keys: 'H', description: 'Рука (Hand/Pan)' },
      { keys: 'F', description: 'Фрейм' },
      { keys: 'R', description: 'Прямоугольник' },
      { keys: 'O', description: 'Эллипс' },
      { keys: 'L', description: 'Линия' },
      { keys: 'Y', description: 'Полигон' },
      { keys: 'N', description: 'Перо (Pen)' },
      { keys: 'B', description: 'Изгиб (Bend)' },
      { keys: 'S', description: 'Звезда' },
      { keys: 'A', description: 'Дуга (Arc)' },
      { keys: 'T', description: 'Текст' },
      { keys: 'C', description: 'Комментарий' },
    ],
  },
  {
    title: 'Редактирование',
    shortcuts: [
      { keys: 'Ctrl+Z', description: 'Отменить' },
      { keys: 'Ctrl+Shift+Z', description: 'Повторить' },
      { keys: 'Ctrl+C', description: 'Копировать элементы' },
      { keys: 'Ctrl+V', description: 'Вставить элементы' },
      { keys: 'Ctrl+D', description: 'Дублировать' },
      { keys: 'Ctrl+A', description: 'Выбрать всё' },
      { keys: 'Delete / Backspace', description: 'Удалить' },
      { keys: 'Escape', description: 'Отменить выделение' },
    ],
  },
  {
    title: 'Группы и Компоненты',
    shortcuts: [
      { keys: 'Ctrl+G', description: 'Сгруппировать' },
      { keys: 'Ctrl+Shift+G', description: 'Разгруппировать' },
      { keys: 'Ctrl+Alt+K', description: 'Создать компонент' },
      { keys: 'Ctrl+Shift+K', description: 'Отсоединить от компонента' },
      { keys: 'Ctrl+Alt+C', description: 'Копировать стили' },
      { keys: 'Ctrl+Alt+V', description: 'Вставить стили' },
    ],
  },
  {
    title: 'Порядок слоёв',
    shortcuts: [
      { keys: 'Ctrl+]', description: 'Вперёд (Bring Forward)' },
      { keys: 'Ctrl+[', description: 'Назад (Send Backward)' },
      { keys: 'Ctrl+Shift+]', description: 'На передний план' },
      { keys: 'Ctrl+Shift+[', description: 'На задний план' },
    ],
  },
  {
    title: 'Навигация и Выделение',
    shortcuts: [
      { keys: 'Tab', description: 'Выбрать следующий элемент' },
      { keys: 'Shift+Tab', description: 'Выбрать предыдущий элемент' },
      { keys: 'Enter', description: 'Выбрать родителя' },
      { keys: 'F2', description: 'Переименовать элемент' },
      { keys: 'Page Down', description: 'Следующий фрейм' },
      { keys: 'Page Up', description: 'Предыдущий фрейм' },
    ],
  },
  {
    title: 'Умное выделение (Smart Selection)',
    shortcuts: [
      { keys: 'Ctrl+Click', description: 'Выделить похожие элементы (тип, размер, цвет)' },
      { keys: 'Alt+Ctrl+Click', description: 'Выделить только по цвету' },
      { keys: 'Shift+Ctrl+Click', description: 'Добавить похожие к выделению' },
      { keys: 'Alt + Hover', description: 'Показать расстояния до элементов' },
    ],
  },
  {
    title: 'Перемещение',
    shortcuts: [
      { keys: '←↑→↓', description: 'Переместить на 1px' },
      { keys: 'Shift + ←↑→↓', description: 'Переместить на 10px' },
    ],
  },
  {
    title: 'Zoom и Вид',
    shortcuts: [
      { keys: 'Ctrl + =', description: 'Увеличить' },
      { keys: 'Ctrl + -', description: 'Уменьшить' },
      { keys: 'Ctrl+0', description: 'Масштаб 100%' },
      { keys: 'Ctrl+Shift+0', description: 'Масштаб 50%' },
      { keys: 'Ctrl+1', description: 'Вместить всё' },
      { keys: 'Ctrl+Shift+1', description: 'Масштаб 200%' },
      { keys: 'Ctrl+2', description: 'Вместить выбранное' },
    ],
  },
  {
    title: 'Настройки вида',
    shortcuts: [
      { keys: "Ctrl+'", description: 'Показать/скрыть сетку' },
      { keys: "Ctrl+Shift+'", description: 'Привязка к сетке' },
      { keys: 'Ctrl+Shift+;', description: 'Привязка к направляющим' },
      { keys: 'Ctrl+R', description: 'Показать/скрыть линейки' },
      { keys: 'Ctrl+\\', description: 'Показать/скрыть UI панели' },
    ],
  },
  {
    title: 'Свойства элементов',
    shortcuts: [
      { keys: 'Ctrl+Shift+L', description: 'Заблокировать/Разблокировать' },
      { keys: 'Ctrl+Shift+H', description: 'Показать/Скрыть' },
      { keys: '0-9', description: 'Установить opacity (0%–90%)' },
    ],
  },
  {
    title: 'Прототипирование',
    shortcuts: [
      { keys: 'P', description: 'Презентация (Present)' },
      { keys: 'Shift+P', description: 'Режим прототипа' },
    ],
  },
]

export function KeyboardShortcutsHelp({ isOpen, onClose }: KeyboardShortcutsHelpProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200">
          <h2 className="text-xl font-semibold text-neutral-900">Горячие клавиши</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-neutral-100 rounded-md transition-colors"
            title="Закрыть (Escape)"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {shortcuts.map((category) => (
              <div key={category.title}>
                <h3 className="text-sm font-semibold text-neutral-700 uppercase tracking-wide mb-3">
                  {category.title}
                </h3>
                <div className="space-y-2">
                  {category.shortcuts.map((shortcut, index) => (
                    <div key={index} className="flex items-center justify-between gap-4">
                      <span className="text-sm text-neutral-600 flex-1">{shortcut.description}</span>
                      <kbd className="px-2 py-1 bg-neutral-100 border border-neutral-300 rounded text-xs font-mono text-neutral-700 whitespace-nowrap">
                        {shortcut.keys}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-neutral-200 bg-neutral-50">
          <p className="text-xs text-neutral-500 text-center">
            Нажмите <kbd className="px-1.5 py-0.5 bg-white border border-neutral-300 rounded text-xs font-mono">Escape</kbd> или кликните вне окна для закрытия
          </p>
        </div>
      </div>
    </div>
  )
}
