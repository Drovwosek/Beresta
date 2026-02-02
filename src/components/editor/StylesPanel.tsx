import { useState } from 'react'
import { useEditorStore } from '@/stores'
import type { SavedColorStyle, SavedEffectStyle } from '@/features/elements/types'
import { Palette, Type, Sparkles, Plus, Trash2, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

type StyleTab = 'colors' | 'text' | 'effects'

export function StylesPanel() {
  const [activeTab, setActiveTab] = useState<StyleTab>('colors')

  return (
    <div className="flex flex-col h-full">
      {/* Style tabs */}
      <div className="flex border-b border-neutral-200">
        <button
          onClick={() => setActiveTab('colors')}
          className={cn(
            'flex-1 flex items-center justify-center gap-1 px-2 py-2 text-xs transition-colors',
            activeTab === 'colors'
              ? 'bg-white text-blue-600 border-b-2 border-blue-600'
              : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
          )}
        >
          <Palette size={14} />
          <span>Цвета</span>
        </button>
        <button
          onClick={() => setActiveTab('text')}
          className={cn(
            'flex-1 flex items-center justify-center gap-1 px-2 py-2 text-xs transition-colors',
            activeTab === 'text'
              ? 'bg-white text-blue-600 border-b-2 border-blue-600'
              : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
          )}
        >
          <Type size={14} />
          <span>Текст</span>
        </button>
        <button
          onClick={() => setActiveTab('effects')}
          className={cn(
            'flex-1 flex items-center justify-center gap-1 px-2 py-2 text-xs transition-colors',
            activeTab === 'effects'
              ? 'bg-white text-blue-600 border-b-2 border-blue-600'
              : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
          )}
        >
          <Sparkles size={14} />
          <span>Эффекты</span>
        </button>
      </div>

      {/* Style content */}
      <div className="flex-1 overflow-y-auto p-2">
        {activeTab === 'colors' && <ColorStylesList />}
        {activeTab === 'text' && <TextStylesList />}
        {activeTab === 'effects' && <EffectStylesList />}
      </div>
    </div>
  )
}

function ColorStylesList() {
  const colorStyles = useEditorStore((s) => s.colorStyles)
  const deleteColorStyle = useEditorStore((s) => s.deleteColorStyle)
  const applyColorStyle = useEditorStore((s) => s.applyColorStyle)
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const createColorStyle = useEditorStore((s) => s.createColorStyle)
  const elements = useEditorStore((s) => s.elements)

  const styles = Object.values(colorStyles)

  const handleCreateFromSelection = () => {
    if (selectedIds.length === 1) {
      const element = elements[selectedIds[0]]
      if (element && element.fills.length > 0) {
        const fill = element.fills[0]
        const name = `Color ${styles.length + 1}`
        createColorStyle(name, fill)
      }
    }
  }

  const handleApply = (styleId: string) => {
    selectedIds.forEach((id) => {
      applyColorStyle(id, styleId)
    })
  }

  const getColorPreview = (style: SavedColorStyle) => {
    const fill = style.fill
    if (fill.type === 'solid') {
      return fill.color
    } else if (fill.type === 'linear-gradient' || fill.type === 'radial-gradient') {
      const stops = fill.stops.map((s) => s.color).join(', ')
      return fill.type === 'linear-gradient'
        ? `linear-gradient(90deg, ${stops})`
        : `radial-gradient(circle, ${stops})`
    }
    return '#ccc'
  }

  return (
    <div className="space-y-2">
      {selectedIds.length === 1 && (
        <button
          onClick={handleCreateFromSelection}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs rounded bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors"
        >
          <Plus size={14} />
          Создать из выбранного
        </button>
      )}

      {styles.length === 0 ? (
        <div className="text-center text-xs text-neutral-400 py-4">
          Нет сохранённых цветовых стилей
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {styles.map((style) => (
            <div
              key={style.id}
              className="group relative rounded border border-neutral-200 overflow-hidden hover:border-blue-400 transition-colors"
            >
              <div
                className="h-12 cursor-pointer"
                style={{ background: getColorPreview(style) }}
                onClick={() => handleApply(style.id)}
                title={`Применить: ${style.name}`}
              />
              <div className="px-2 py-1 bg-white text-xs truncate">
                {style.name}
              </div>
              <button
                onClick={() => deleteColorStyle(style.id)}
                className="absolute top-1 right-1 p-1 rounded bg-white/80 opacity-0 group-hover:opacity-100 hover:bg-red-100 text-red-600 transition-opacity"
                title="Удалить"
              >
                <Trash2 size={12} />
              </button>
              {selectedIds.length > 0 && (
                <button
                  onClick={() => handleApply(style.id)}
                  className="absolute top-1 left-1 p-1 rounded bg-white/80 opacity-0 group-hover:opacity-100 hover:bg-green-100 text-green-600 transition-opacity"
                  title="Применить"
                >
                  <Check size={12} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function TextStylesList() {
  const textStyles = useEditorStore((s) => s.textStyles)
  const deleteTextStyle = useEditorStore((s) => s.deleteTextStyle)
  const applyTextStyle = useEditorStore((s) => s.applyTextStyle)
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const createTextStyle = useEditorStore((s) => s.createTextStyle)
  const elements = useEditorStore((s) => s.elements)

  const styles = Object.values(textStyles)

  const handleCreateFromSelection = () => {
    if (selectedIds.length === 1) {
      const element = elements[selectedIds[0]]
      if (element && element.type === 'text') {
        const name = `Text ${styles.length + 1}`
        createTextStyle(name, element.textStyle)
      }
    }
  }

  const handleApply = (styleId: string) => {
    selectedIds.forEach((id) => {
      applyTextStyle(id, styleId)
    })
  }

  const selectedElement = selectedIds.length === 1 ? elements[selectedIds[0]] : null
  const canCreateFromSelection = selectedElement?.type === 'text'

  return (
    <div className="space-y-2">
      {canCreateFromSelection && (
        <button
          onClick={handleCreateFromSelection}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs rounded bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors"
        >
          <Plus size={14} />
          Создать из выбранного
        </button>
      )}

      {styles.length === 0 ? (
        <div className="text-center text-xs text-neutral-400 py-4">
          Нет сохранённых текстовых стилей
        </div>
      ) : (
        <div className="space-y-2">
          {styles.map((style) => (
            <div
              key={style.id}
              className="group relative rounded border border-neutral-200 p-2 hover:border-blue-400 transition-colors cursor-pointer"
              onClick={() => handleApply(style.id)}
              title={`Применить: ${style.name}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{style.name}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteTextStyle(style.id)
                  }}
                  className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-red-100 text-red-600 transition-opacity"
                  title="Удалить"
                >
                  <Trash2 size={12} />
                </button>
              </div>
              <div className="text-xs text-neutral-500 mt-1">
                {style.style.fontFamily}, {style.style.fontSize}px, {style.style.fontWeight}
              </div>
              <div
                className="mt-2 text-sm truncate"
                style={{
                  fontFamily: style.style.fontFamily,
                  fontSize: Math.min(style.style.fontSize, 16),
                  fontWeight: style.style.fontWeight,
                  fontStyle: style.style.fontStyle,
                }}
              >
                Aa Bb Cc
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function EffectStylesList() {
  const effectStyles = useEditorStore((s) => s.effectStyles)
  const deleteEffectStyle = useEditorStore((s) => s.deleteEffectStyle)
  const applyEffectStyle = useEditorStore((s) => s.applyEffectStyle)
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const createEffectStyle = useEditorStore((s) => s.createEffectStyle)
  const elements = useEditorStore((s) => s.elements)

  const styles = Object.values(effectStyles)

  const handleCreateFromSelection = () => {
    if (selectedIds.length === 1) {
      const element = elements[selectedIds[0]]
      if (element && element.effects && element.effects.length > 0) {
        const name = `Effect ${styles.length + 1}`
        createEffectStyle(name, element.effects)
      }
    }
  }

  const handleApply = (styleId: string) => {
    selectedIds.forEach((id) => {
      applyEffectStyle(id, styleId)
    })
  }

  const selectedElement = selectedIds.length === 1 ? elements[selectedIds[0]] : null
  const canCreateFromSelection = selectedElement?.effects && selectedElement.effects.length > 0

  const getEffectDescription = (style: SavedEffectStyle) => {
    return style.effects
      .map((effect) => {
        switch (effect.type) {
          case 'drop-shadow': return 'Drop Shadow'
          case 'inner-shadow': return 'Inner Shadow'
          case 'layer-blur': return `Blur ${effect.blur}px`
          default: return 'Effect'
        }
      })
      .join(', ')
  }

  return (
    <div className="space-y-2">
      {canCreateFromSelection && (
        <button
          onClick={handleCreateFromSelection}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs rounded bg-blue-50 hover:bg-blue-100 text-blue-600 transition-colors"
        >
          <Plus size={14} />
          Создать из выбранного
        </button>
      )}

      {styles.length === 0 ? (
        <div className="text-center text-xs text-neutral-400 py-4">
          Нет сохранённых стилей эффектов
        </div>
      ) : (
        <div className="space-y-2">
          {styles.map((style) => (
            <div
              key={style.id}
              className="group relative rounded border border-neutral-200 p-2 hover:border-blue-400 transition-colors cursor-pointer"
              onClick={() => handleApply(style.id)}
              title={`Применить: ${style.name}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{style.name}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteEffectStyle(style.id)
                  }}
                  className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-red-100 text-red-600 transition-opacity"
                  title="Удалить"
                >
                  <Trash2 size={12} />
                </button>
              </div>
              <div className="text-xs text-neutral-500 mt-1">
                {getEffectDescription(style)}
              </div>
              {/* Effect preview */}
              <div className="mt-2 flex justify-center">
                <div
                  className="w-8 h-8 rounded bg-neutral-200"
                  style={{
                    boxShadow: style.effects
                      .filter((e) => e.type === 'drop-shadow')
                      .map((e) => {
                        if (e.type === 'drop-shadow') {
                          return `${e.offsetX}px ${e.offsetY}px ${e.blur}px ${e.color}`
                        }
                        return ''
                      })
                      .join(', '),
                    filter: style.effects
                      .filter((e) => e.type === 'layer-blur')
                      .map((e) => {
                        if (e.type === 'layer-blur') {
                          return `blur(${e.blur}px)`
                        }
                        return ''
                      })
                      .join(' '),
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
