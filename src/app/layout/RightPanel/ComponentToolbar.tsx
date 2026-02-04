import { useEditorStore } from '@/stores'
import type { ComponentElement, InstanceElement } from '@/features/elements/types'
import { Component, Copy, Unlink, RotateCcw, Grid } from 'lucide-react'
import { Section } from './Section'

export function ComponentToolbar() {
  const createComponent = useEditorStore((s) => s.createComponent)
  const selectedIds = useEditorStore((s) => s.selectedIds)

  if (selectedIds.length === 0) return null

  return (
    <Section title="Компонент">
      <button
        onClick={createComponent}
        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded bg-purple-50 hover:bg-purple-100 text-purple-600 hover:text-purple-700 transition-colors text-sm"
        title="Создать компонент из выделенных элементов (Ctrl+Alt+K)"
      >
        <Component size={16} />
        Создать компонент
      </button>
      <p className="text-xs text-neutral-400 mt-2">
        Ctrl+Alt+K для быстрого создания
      </p>
    </Section>
  )
}

interface ComponentControlsProps {
  element: ComponentElement
}

export function ComponentControls({ element }: ComponentControlsProps) {
  const createInstance = useEditorStore((s) => s.createInstance)

  return (
    <Section title="Главный компонент">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm text-purple-600">
          <Component size={14} />
          <span className="font-medium">{element.name}</span>
        </div>
        <button
          onClick={() => createInstance(element.id)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded bg-purple-50 hover:bg-purple-100 text-purple-600 hover:text-purple-700 transition-colors text-sm"
          title="Создать экземпляр компонента"
        >
          <Copy size={14} />
          Создать экземпляр
        </button>
        <p className="text-xs text-neutral-400">
          Изменения в компоненте отразятся на всех экземплярах
        </p>
      </div>
    </Section>
  )
}

interface InstanceControlsProps {
  element: InstanceElement
}

export function InstanceControls({ element }: InstanceControlsProps) {
  const elements = useEditorStore((s) => s.elements)
  const detachInstance = useEditorStore((s) => s.detachInstance)
  const resetInstance = useEditorStore((s) => s.resetInstance)
  const swapInstance = useEditorStore((s) => s.swapInstance)
  const getAvailableComponents = useEditorStore((s) => s.getAvailableComponents)

  const component = elements[element.componentId] as ComponentElement | undefined
  const hasOverrides = Object.keys(element.overrides).length > 0
  const availableComponents = getAvailableComponents()

  const handleSwap = (newComponentId: string) => {
    if (newComponentId !== element.componentId) {
      swapInstance(element.id, newComponentId)
    }
  }

  return (
    <Section title="Экземпляр компонента">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm text-purple-600">
          <Component size={14} />
          <span>
            Экземпляр: <span className="font-medium">{component?.name || 'Unknown'}</span>
          </span>
        </div>

        {availableComponents.length > 1 && (
          <div>
            <label className="text-xs text-neutral-500 mb-1 block">Заменить на</label>
            <select
              value={element.componentId}
              onChange={(e) => handleSwap(e.target.value)}
              className="w-full px-2 py-1 text-sm bg-neutral-50 border border-neutral-200 rounded focus:border-purple-500 focus:outline-none"
            >
              {availableComponents.map((comp) => (
                <option key={comp.id} value={comp.id}>
                  {comp.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {hasOverrides && (
          <div className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded">
            Есть локальные изменения
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={() => resetInstance(element.id)}
            disabled={!hasOverrides}
            className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded text-sm transition-colors ${
              hasOverrides
                ? 'bg-neutral-100 hover:bg-neutral-200 text-neutral-600 hover:text-neutral-900'
                : 'bg-neutral-50 text-neutral-300 cursor-not-allowed'
            }`}
            title="Сбросить все изменения к оригиналу"
          >
            <RotateCcw size={14} />
            Сбросить
          </button>
          <button
            onClick={() => detachInstance(element.id)}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded bg-red-50 hover:bg-red-100 text-red-600 hover:text-red-700 transition-colors text-sm"
            title="Отвязать от компонента"
          >
            <Unlink size={14} />
            Отвязать
          </button>
        </div>

        <p className="text-xs text-neutral-400">
          Отвязка преобразует экземпляр в обычную группу
        </p>
      </div>
    </Section>
  )
}

interface CombineAsVariantsToolbarProps {
  componentIds: string[]
}

export function CombineAsVariantsToolbar({ componentIds }: CombineAsVariantsToolbarProps) {
  const combineAsVariants = useEditorStore((s) => s.combineAsVariants)

  const handleCombine = () => {
    combineAsVariants(componentIds)
  }

  return (
    <Section title="Варианты">
      <button
        onClick={handleCombine}
        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded bg-purple-50 hover:bg-purple-100 text-purple-600 hover:text-purple-700 transition-colors text-sm"
        title="Объединить компоненты как варианты"
      >
        <Grid size={16} />
        Объединить как варианты
      </button>
      <p className="text-xs text-neutral-400 mt-2">
        Выбрано {componentIds.length} компонентов
      </p>
    </Section>
  )
}
