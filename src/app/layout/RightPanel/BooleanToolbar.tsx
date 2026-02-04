import { useEditorStore } from '@/stores'
import { Combine, Minus, Maximize2, X, Layers, Scan, EyeOff, Trash2 } from 'lucide-react'
import { Section } from './Section'

export function BooleanToolbar() {
  const booleanUnion = useEditorStore((s) => s.booleanUnion)
  const booleanSubtract = useEditorStore((s) => s.booleanSubtract)
  const booleanIntersect = useEditorStore((s) => s.booleanIntersect)
  const booleanExclude = useEditorStore((s) => s.booleanExclude)
  const flattenSelection = useEditorStore((s) => s.flattenSelection)

  const operations = [
    { action: booleanUnion, icon: <Combine size={16} />, label: 'Union', title: 'Объединить (Union)' },
    { action: booleanSubtract, icon: <Minus size={16} />, label: 'Subtract', title: 'Вычесть (Subtract)' },
    { action: booleanIntersect, icon: <Maximize2 size={16} />, label: 'Intersect', title: 'Пересечение (Intersect)' },
    { action: booleanExclude, icon: <X size={16} />, label: 'Exclude', title: 'Исключить (Exclude)' },
  ]

  return (
    <Section title="Boolean операции">
      <div className="grid grid-cols-4 gap-1">
        {operations.map((op) => (
          <button
            key={op.label}
            onClick={op.action}
            className="flex flex-col items-center justify-center p-2 rounded bg-neutral-100 hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900 transition-colors"
            title={op.title}
          >
            {op.icon}
            <span className="text-[10px] mt-1">{op.label}</span>
          </button>
        ))}
      </div>
      <button
        onClick={flattenSelection}
        className="mt-2 w-full flex items-center justify-center gap-2 px-3 py-2 rounded bg-neutral-100 hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900 transition-colors text-sm"
        title="Объединить в один путь (Flatten)"
      >
        <Layers size={16} />
        Flatten
      </button>
    </Section>
  )
}

export function FlattenButton() {
  const flattenSelection = useEditorStore((s) => s.flattenSelection)

  return (
    <Section title="Преобразование">
      <button
        onClick={flattenSelection}
        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded bg-neutral-100 hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900 transition-colors text-sm"
        title="Конвертировать в путь (Flatten)"
      >
        <Layers size={16} />
        Flatten (в путь)
      </button>
    </Section>
  )
}

export function MaskToolbar() {
  const useAsMask = useEditorStore((s) => s.useAsMask)

  return (
    <Section title="Маска">
      <button
        onClick={useAsMask}
        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded bg-neutral-100 hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900 transition-colors text-sm"
        title="Использовать верхний элемент как маску"
      >
        <Scan size={16} />
        Использовать как маску
      </button>
      <p className="text-xs text-neutral-400 mt-2">
        Верхний элемент станет маской для остальных
      </p>
    </Section>
  )
}

interface MaskControlsProps {
  elementId: string
  maskId: string
}

export function MaskControls({ elementId, maskId }: MaskControlsProps) {
  const elements = useEditorStore((s) => s.elements)
  const removeMask = useEditorStore((s) => s.removeMask)
  const toggleMaskVisibility = useEditorStore((s) => s.toggleMaskVisibility)

  const maskElement = elements[maskId]
  if (!maskElement) return null

  return (
    <Section title="Маска">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-neutral-600">{maskElement.name}</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => toggleMaskVisibility(elementId)}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded bg-neutral-100 hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900 transition-colors text-sm"
            title={maskElement.maskVisible ? 'Скрыть контур маски' : 'Показать контур маски'}
          >
            <EyeOff size={14} />
            {maskElement.maskVisible ? 'Скрыть' : 'Показать'}
          </button>
          <button
            onClick={() => removeMask(elementId)}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 transition-colors text-sm"
            title="Удалить маску"
          >
            <Trash2 size={14} />
            Удалить
          </button>
        </div>
      </div>
    </Section>
  )
}
