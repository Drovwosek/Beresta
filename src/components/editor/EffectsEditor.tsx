import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import type { Effect } from '@/features/elements/types'

interface EffectsEditorProps {
  effects: Effect[]
  onChange: (effects: Effect[]) => void
}

export function EffectsEditor({ effects, onChange }: EffectsEditorProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null)

  const addEffect = (type: Effect['type']) => {
    let newEffect: Effect
    switch (type) {
      case 'drop-shadow':
        newEffect = { type: 'drop-shadow', offsetX: 0, offsetY: 4, blur: 8, color: '#000000', opacity: 0.25 }
        break
      case 'inner-shadow':
        newEffect = { type: 'inner-shadow', offsetX: 0, offsetY: 2, blur: 4, color: '#000000', opacity: 0.25 }
        break
      case 'layer-blur':
        newEffect = { type: 'layer-blur', blur: 4 }
        break
      case 'background-blur':
        newEffect = { type: 'background-blur', blur: 10 }
        break
      case 'noise':
        newEffect = { type: 'noise', noiseType: 'gaussian', intensity: 0.1 }
        break
    }

    onChange([...effects, newEffect])
    setExpandedIndex(effects.length)
  }

  const removeEffect = (index: number) => {
    onChange(effects.filter((_, i) => i !== index))
    setExpandedIndex(null)
  }

  const updateEffect = <T extends Effect>(index: number, updates: Partial<T>) => {
    onChange(effects.map((effect, i) => (i === index ? { ...effect, ...updates } as Effect : effect)))
  }

  return (
    <div className="space-y-2">
      {effects.map((effect, index) => (
        <div key={index} className="border border-neutral-200 rounded p-2">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
              className="text-xs font-medium text-neutral-700 flex-1 text-left"
            >
              {effect.type === 'drop-shadow'
                ? 'Drop Shadow'
                : effect.type === 'layer-blur'
                  ? 'Layer Blur'
                  : effect.type === 'background-blur'
                    ? 'Background Blur'
                    : effect.type === 'noise'
                      ? 'Noise'
                      : 'Inner Shadow'}
            </button>
            <button
              onClick={() => removeEffect(index)}
              className="p-1 text-neutral-500 hover:text-red-600 transition-colors"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>

          {expandedIndex === index && (
            <div className="space-y-2">
              {effect.type === 'drop-shadow' && (
                <DropShadowEditor
                  effect={effect}
                  onChange={(updates) => updateEffect(index, updates)}
                />
              )}
              {effect.type === 'layer-blur' && (
                <LayerBlurEditor
                  effect={effect}
                  onChange={(updates) => updateEffect(index, updates)}
                />
              )}
              {effect.type === 'inner-shadow' && (
                <InnerShadowEditor
                  effect={effect}
                  onChange={(updates) => updateEffect(index, updates)}
                />
              )}
              {effect.type === 'background-blur' && (
                <BackgroundBlurEditor
                  effect={effect}
                  onChange={(updates) => updateEffect(index, updates)}
                />
              )}
              {effect.type === 'noise' && (
                <NoiseEditor
                  effect={effect}
                  onChange={(updates) => updateEffect(index, updates)}
                />
              )}
            </div>
          )}
        </div>
      ))}

      {/* Add Effect Button with dropdown */}
      <AddEffectDropdown onAdd={addEffect} />
    </div>
  )
}

function AddEffectDropdown({ onAdd }: { onAdd: (type: Effect['type']) => void }) {
  const [isOpen, setIsOpen] = useState(false)

  const effectTypes: { type: Effect['type']; label: string }[] = [
    { type: 'drop-shadow', label: 'Drop Shadow' },
    { type: 'inner-shadow', label: 'Inner Shadow' },
    { type: 'layer-blur', label: 'Layer Blur' },
    { type: 'background-blur', label: 'Background Blur' },
    { type: 'noise', label: 'Noise' },
  ]

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-2 py-1.5 text-xs bg-neutral-100 text-neutral-600 rounded hover:bg-neutral-200 transition-colors flex items-center justify-center gap-1"
      >
        <Plus className="w-3 h-3" />
        <span>Добавить эффект</span>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-neutral-200 rounded shadow-lg z-10">
          {effectTypes.map(({ type, label }) => (
            <button
              key={type}
              onClick={() => {
                onAdd(type)
                setIsOpen(false)
              }}
              className="w-full px-3 py-2 text-xs text-left text-neutral-700 hover:bg-neutral-100 transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

interface DropShadowEditorProps {
  effect: Extract<Effect, { type: 'drop-shadow' }>
  onChange: (updates: Partial<Effect>) => void
}

function DropShadowEditor({ effect, onChange }: DropShadowEditorProps) {
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs text-neutral-500">X</label>
          <input
            type="number"
            value={effect.offsetX}
            onChange={(e) => onChange({ offsetX: parseFloat(e.target.value) || 0 })}
            className="w-full px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-xs text-neutral-500">Y</label>
          <input
            type="number"
            value={effect.offsetY}
            onChange={(e) => onChange({ offsetY: parseFloat(e.target.value) || 0 })}
            className="w-full px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="text-xs text-neutral-500">Размытие</label>
        <input
          type="range"
          min="0"
          max="50"
          value={effect.blur}
          onChange={(e) => onChange({ blur: parseFloat(e.target.value) })}
          className="w-full"
        />
        <div className="text-xs text-neutral-600 text-right">{effect.blur}px</div>
      </div>

      <div>
        <label className="text-xs text-neutral-500 mb-1 block">Цвет</label>
        <div className="flex gap-2">
          <input
            type="color"
            value={effect.color}
            onChange={(e) => onChange({ color: e.target.value })}
            className="w-8 h-8 rounded border border-neutral-200 cursor-pointer"
          />
          <input
            type="text"
            value={effect.color.toUpperCase()}
            onChange={(e) => onChange({ color: e.target.value })}
            className="flex-1 px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="text-xs text-neutral-500">Прозрачность</label>
        <input
          type="range"
          min="0"
          max="100"
          value={effect.opacity * 100}
          onChange={(e) => onChange({ opacity: parseFloat(e.target.value) / 100 })}
          className="w-full"
        />
        <div className="text-xs text-neutral-600 text-right">{Math.round(effect.opacity * 100)}%</div>
      </div>
    </div>
  )
}

interface LayerBlurEditorProps {
  effect: Extract<Effect, { type: 'layer-blur' }>
  onChange: (updates: Partial<Effect>) => void
}

function LayerBlurEditor({ effect, onChange }: LayerBlurEditorProps) {
  return (
    <div className="space-y-2">
      <div>
        <label className="text-xs text-neutral-500">Размытие</label>
        <input
          type="range"
          min="0"
          max="50"
          value={effect.blur}
          onChange={(e) => onChange({ blur: parseFloat(e.target.value) })}
          className="w-full"
        />
        <div className="text-xs text-neutral-600 text-right">{effect.blur}px</div>
      </div>
    </div>
  )
}

interface InnerShadowEditorProps {
  effect: Extract<Effect, { type: 'inner-shadow' }>
  onChange: (updates: Partial<Effect>) => void
}

interface BackgroundBlurEditorProps {
  effect: Extract<Effect, { type: 'background-blur' }>
  onChange: (updates: Partial<Effect>) => void
}

function BackgroundBlurEditor({ effect, onChange }: BackgroundBlurEditorProps) {
  return (
    <div className="space-y-2">
      <div>
        <label className="text-xs text-neutral-500">Размытие</label>
        <input
          type="range"
          min="0"
          max="100"
          value={effect.blur}
          onChange={(e) => onChange({ blur: parseFloat(e.target.value) })}
          className="w-full"
        />
        <div className="text-xs text-neutral-600 text-right">{effect.blur}px</div>
      </div>
    </div>
  )
}

function InnerShadowEditor({ effect, onChange }: InnerShadowEditorProps) {
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs text-neutral-500">X</label>
          <input
            type="number"
            value={effect.offsetX}
            onChange={(e) => onChange({ offsetX: parseFloat(e.target.value) || 0 })}
            className="w-full px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-xs text-neutral-500">Y</label>
          <input
            type="number"
            value={effect.offsetY}
            onChange={(e) => onChange({ offsetY: parseFloat(e.target.value) || 0 })}
            className="w-full px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="text-xs text-neutral-500">Размытие</label>
        <input
          type="range"
          min="0"
          max="50"
          value={effect.blur}
          onChange={(e) => onChange({ blur: parseFloat(e.target.value) })}
          className="w-full"
        />
        <div className="text-xs text-neutral-600 text-right">{effect.blur}px</div>
      </div>

      <div>
        <label className="text-xs text-neutral-500 mb-1 block">Цвет</label>
        <div className="flex gap-2">
          <input
            type="color"
            value={effect.color}
            onChange={(e) => onChange({ color: e.target.value })}
            className="w-8 h-8 rounded border border-neutral-200 cursor-pointer"
          />
          <input
            type="text"
            value={effect.color.toUpperCase()}
            onChange={(e) => onChange({ color: e.target.value })}
            className="flex-1 px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="text-xs text-neutral-500">Прозрачность</label>
        <input
          type="range"
          min="0"
          max="100"
          value={effect.opacity * 100}
          onChange={(e) => onChange({ opacity: parseFloat(e.target.value) / 100 })}
          className="w-full"
        />
        <div className="text-xs text-neutral-600 text-right">{Math.round(effect.opacity * 100)}%</div>
      </div>
    </div>
  )
}

interface NoiseEditorProps {
  effect: Extract<Effect, { type: 'noise' }>
  onChange: (updates: Partial<Effect>) => void
}

function NoiseEditor({ effect, onChange }: NoiseEditorProps) {
  return (
    <div className="space-y-2">
      <div>
        <label className="text-xs text-neutral-500">Тип</label>
        <select
          value={effect.noiseType}
          onChange={(e) => onChange({ noiseType: e.target.value as 'gaussian' | 'uniform' })}
          className="w-full px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
        >
          <option value="gaussian">Gaussian</option>
          <option value="uniform">Uniform</option>
        </select>
      </div>

      <div>
        <label className="text-xs text-neutral-500">Интенсивность</label>
        <input
          type="range"
          min="0"
          max="100"
          value={effect.intensity * 100}
          onChange={(e) => onChange({ intensity: parseFloat(e.target.value) / 100 })}
          className="w-full"
        />
        <div className="text-xs text-neutral-600 text-right">{Math.round(effect.intensity * 100)}%</div>
      </div>
    </div>
  )
}
