import { useState } from 'react'
import type { Fill, GradientStop } from '@/features/elements/types'
import { createDefaultGradientStops } from '@/lib/gradients'
import { Plus, Trash2 } from 'lucide-react'

interface GradientEditorProps {
  fills: Fill[]
  onChange: (fills: Fill[]) => void
}

export function GradientEditor({ fills, onChange }: GradientEditorProps) {
  const fill = fills[0]
  const [fillType, setFillType] = useState<'solid' | 'linear-gradient' | 'radial-gradient'>(
    fill?.type || 'solid'
  )

  const handleTypeChange = (newType: 'solid' | 'linear-gradient' | 'radial-gradient') => {
    setFillType(newType)

    if (newType === 'solid') {
      onChange([
        {
          type: 'solid',
          color: fill?.type === 'solid' ? fill.color : '#D9D9D9',
          opacity: 1,
        },
      ])
    } else if (newType === 'linear-gradient') {
      onChange([
        {
          type: 'linear-gradient',
          angle: 0,
          stops: createDefaultGradientStops(),
          opacity: 1,
        },
      ])
    } else if (newType === 'radial-gradient') {
      onChange([
        {
          type: 'radial-gradient',
          centerX: 0.5,
          centerY: 0.5,
          radius: 0.5,
          stops: createDefaultGradientStops(),
          opacity: 1,
        },
      ])
    }
  }

  // Solid fill
  if (fillType === 'solid') {
    const solidFill = fill?.type === 'solid' ? fill : { type: 'solid' as const, color: '#D9D9D9', opacity: 1 }

    return (
      <div className="space-y-2">
        <select
          value={fillType}
          onChange={(e) => handleTypeChange(e.target.value as any)}
          className="w-full px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
        >
          <option value="solid">Сплошная</option>
          <option value="linear-gradient">Линейный градиент</option>
          <option value="radial-gradient">Радиальный градиент</option>
        </select>

        <div className="flex items-center gap-2">
          <input
            type="color"
            value={solidFill.color}
            onChange={(e) =>
              onChange([{ ...solidFill, color: e.target.value }])
            }
            className="w-8 h-8 rounded border border-neutral-200 cursor-pointer"
          />
          <input
            type="text"
            value={solidFill.color.toUpperCase()}
            onChange={(e) =>
              onChange([{ ...solidFill, color: e.target.value }])
            }
            className="flex-1 px-2 py-1 text-sm bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>
    )
  }

  // Linear gradient
  if (fillType === 'linear-gradient') {
    const linearFill =
      fill?.type === 'linear-gradient'
        ? fill
        : { type: 'linear-gradient' as const, angle: 0, stops: createDefaultGradientStops(), opacity: 1 }

    return (
      <div className="space-y-3">
        <select
          value={fillType}
          onChange={(e) => handleTypeChange(e.target.value as any)}
          className="w-full px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
        >
          <option value="solid">Сплошная</option>
          <option value="linear-gradient">Линейный градиент</option>
          <option value="radial-gradient">Радиальный градиент</option>
        </select>

        {/* Angle */}
        <div>
          <label className="text-xs text-neutral-500 mb-1 block">Угол</label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="0"
              max="360"
              value={linearFill.angle}
              onChange={(e) =>
                onChange([{ ...linearFill, angle: parseInt(e.target.value) }])
              }
              className="flex-1"
            />
            <span className="text-sm text-neutral-600 w-12 text-right">
              {linearFill.angle}°
            </span>
          </div>
        </div>

        {/* Gradient Stops */}
        <GradientStopsEditor
          stops={linearFill.stops}
          onChange={(stops) => onChange([{ ...linearFill, stops }])}
        />
      </div>
    )
  }

  // Radial gradient
  if (fillType === 'radial-gradient') {
    const radialFill =
      fill?.type === 'radial-gradient'
        ? fill
        : {
            type: 'radial-gradient' as const,
            centerX: 0.5,
            centerY: 0.5,
            radius: 0.5,
            stops: createDefaultGradientStops(),
            opacity: 1,
          }

    return (
      <div className="space-y-3">
        <select
          value={fillType}
          onChange={(e) => handleTypeChange(e.target.value as any)}
          className="w-full px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
        >
          <option value="solid">Сплошная</option>
          <option value="linear-gradient">Линейный градиент</option>
          <option value="radial-gradient">Радиальный градиент</option>
        </select>

        {/* Center X */}
        <div>
          <label className="text-xs text-neutral-500 mb-1 block">Центр X</label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="0"
              max="100"
              value={radialFill.centerX * 100}
              onChange={(e) =>
                onChange([
                  { ...radialFill, centerX: parseInt(e.target.value) / 100 },
                ])
              }
              className="flex-1"
            />
            <span className="text-sm text-neutral-600 w-12 text-right">
              {Math.round(radialFill.centerX * 100)}%
            </span>
          </div>
        </div>

        {/* Center Y */}
        <div>
          <label className="text-xs text-neutral-500 mb-1 block">Центр Y</label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="0"
              max="100"
              value={radialFill.centerY * 100}
              onChange={(e) =>
                onChange([
                  { ...radialFill, centerY: parseInt(e.target.value) / 100 },
                ])
              }
              className="flex-1"
            />
            <span className="text-sm text-neutral-600 w-12 text-right">
              {Math.round(radialFill.centerY * 100)}%
            </span>
          </div>
        </div>

        {/* Radius */}
        <div>
          <label className="text-xs text-neutral-500 mb-1 block">Радиус</label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="0"
              max="100"
              value={radialFill.radius * 100}
              onChange={(e) =>
                onChange([
                  { ...radialFill, radius: parseInt(e.target.value) / 100 },
                ])
              }
              className="flex-1"
            />
            <span className="text-sm text-neutral-600 w-12 text-right">
              {Math.round(radialFill.radius * 100)}%
            </span>
          </div>
        </div>

        {/* Gradient Stops */}
        <GradientStopsEditor
          stops={radialFill.stops}
          onChange={(stops) => onChange([{ ...radialFill, stops }])}
        />
      </div>
    )
  }

  return null
}

interface GradientStopsEditorProps {
  stops: GradientStop[]
  onChange: (stops: GradientStop[]) => void
}

function GradientStopsEditor({ stops, onChange }: GradientStopsEditorProps) {
  const addStop = () => {
    const newOffset = stops.length > 0 ? (stops[stops.length - 1].offset + 1) / 2 : 0.5
    onChange([
      ...stops,
      {
        offset: newOffset,
        color: '#808080',
        opacity: 1,
      },
    ])
  }

  const removeStop = (index: number) => {
    if (stops.length <= 2) return // Keep at least 2 stops
    onChange(stops.filter((_, i) => i !== index))
  }

  const updateStop = (index: number, updates: Partial<GradientStop>) => {
    onChange(
      stops.map((stop, i) => (i === index ? { ...stop, ...updates } : stop))
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs text-neutral-500">Точки градиента</label>
        <button
          onClick={addStop}
          className="p-1 text-blue-600 hover:text-blue-700"
          title="Добавить точку"
        >
          <Plus size={14} />
        </button>
      </div>

      <div className="space-y-2 max-h-48 overflow-y-auto">
        {stops.map((stop, index) => (
          <div
            key={index}
            className="flex items-center gap-2 p-2 bg-neutral-50 rounded border border-neutral-200"
          >
            <input
              type="color"
              value={stop.color}
              onChange={(e) => updateStop(index, { color: e.target.value })}
              className="w-6 h-6 rounded border border-neutral-200 cursor-pointer"
            />
            <input
              type="number"
              min="0"
              max="100"
              step="1"
              value={Math.round(stop.offset * 100)}
              onChange={(e) =>
                updateStop(index, { offset: parseInt(e.target.value) / 100 })
              }
              className="w-14 px-1 py-1 text-xs bg-white border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
            />
            <span className="text-xs text-neutral-400">%</span>
            {stops.length > 2 && (
              <button
                onClick={() => removeStop(index)}
                className="ml-auto p-1 text-red-600 hover:text-red-700"
                title="Удалить точку"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
