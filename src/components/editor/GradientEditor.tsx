import { useState, useRef } from 'react'
import type { Fill, GradientStop, ImageFill, ImageFillMode } from '@/features/elements/types'
import { createDefaultGradientStops } from '@/lib/gradients'
import { Plus, Trash2, Image as ImageIcon } from 'lucide-react'

interface GradientEditorProps {
  fills: Fill[]
  onChange: (fills: Fill[]) => void
}

type FillTypeOption = 'solid' | 'linear-gradient' | 'radial-gradient' | 'image'

export function GradientEditor({ fills, onChange }: GradientEditorProps) {
  const [selectedFillIndex, setSelectedFillIndex] = useState(0)
  const fill = fills[selectedFillIndex] || fills[0]
  const [fillType, setFillType] = useState<FillTypeOption>(
    fill?.type || 'solid'
  )

  const addFill = () => {
    onChange([
      ...fills,
      {
        type: 'solid',
        color: '#D9D9D9',
        opacity: 1,
      },
    ])
    setSelectedFillIndex(fills.length)
  }

  const removeFill = (index: number) => {
    if (fills.length <= 1) return // Keep at least one fill
    onChange(fills.filter((_, i) => i !== index))
    if (selectedFillIndex >= fills.length - 1) {
      setSelectedFillIndex(Math.max(0, fills.length - 2))
    }
  }

  const updateFillAtIndex = (index: number, newFill: Fill) => {
    onChange(fills.map((f, i) => (i === index ? newFill : f)))
  }

  const handleTypeChange = (newType: FillTypeOption) => {
    setFillType(newType)

    let newFill: Fill
    if (newType === 'solid') {
      newFill = {
        type: 'solid',
        color: fill?.type === 'solid' ? fill.color : '#D9D9D9',
        opacity: 1,
      }
    } else if (newType === 'linear-gradient') {
      newFill = {
        type: 'linear-gradient',
        angle: 0,
        stops: createDefaultGradientStops(),
        opacity: 1,
      }
    } else if (newType === 'radial-gradient') {
      newFill = {
        type: 'radial-gradient',
        centerX: 0.5,
        centerY: 0.5,
        radius: 0.5,
        stops: createDefaultGradientStops(),
        opacity: 1,
      }
    } else {
      // image
      newFill = {
        type: 'image',
        src: '',
        mode: 'fill',
        opacity: 1,
      }
    }
    updateFillAtIndex(selectedFillIndex, newFill)
  }

  // Multiple fills UI
  const fillsListUI = (
    <div className="space-y-2 mb-3">
      <div className="flex items-center justify-between">
        <label className="text-xs text-neutral-500">Заливки</label>
        <button
          onClick={addFill}
          className="p-1 text-blue-600 hover:text-blue-700"
          title="Добавить заливку"
        >
          <Plus size={14} />
        </button>
      </div>
      {fills.length > 1 && (
        <div className="space-y-1">
          {fills.map((f, index) => (
            <div
              key={index}
              onClick={() => setSelectedFillIndex(index)}
              className={`flex items-center gap-2 p-2 rounded border cursor-pointer ${
                selectedFillIndex === index
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-neutral-200 bg-neutral-50 hover:bg-neutral-100'
              }`}
            >
              <div
                className="w-4 h-4 rounded border border-neutral-300 flex items-center justify-center"
                style={{
                  background:
                    f.type === 'solid'
                      ? f.color
                      : f.type === 'linear-gradient'
                        ? `linear-gradient(${f.angle}deg, ${f.stops.map((s) => `${s.color} ${s.offset * 100}%`).join(', ')})`
                        : f.type === 'radial-gradient'
                          ? 'radial-gradient(circle, ' + f.stops.map((s) => `${s.color} ${s.offset * 100}%`).join(', ') + ')'
                          : '#f0f0f0',
                  backgroundImage: f.type === 'image' && f.src ? `url(${f.src})` : undefined,
                  backgroundSize: 'cover',
                }}
              >
                {f.type === 'image' && !f.src && <ImageIcon size={10} className="text-neutral-400" />}
              </div>
              <span className="text-xs flex-1">
                {f.type === 'solid'
                  ? 'Сплошная'
                  : f.type === 'linear-gradient'
                    ? 'Линейный градиент'
                    : f.type === 'radial-gradient'
                      ? 'Радиальный градиент'
                      : 'Изображение'}
              </span>
              {fills.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    removeFill(index)
                  }}
                  className="p-1 text-red-600 hover:text-red-700"
                  title="Удалить заливку"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )

  // Solid fill
  if (fillType === 'solid') {
    const solidFill = fill?.type === 'solid' ? fill : { type: 'solid' as const, color: '#D9D9D9', opacity: 1 }

    return (
      <div className="space-y-2">
        {fillsListUI}

        <FillTypeSelect value={fillType} onChange={handleTypeChange} />

        <div className="flex items-center gap-2">
          <input
            type="color"
            value={solidFill.color}
            onChange={(e) =>
              updateFillAtIndex(selectedFillIndex, { ...solidFill, color: e.target.value })
            }
            className="w-8 h-8 rounded border border-neutral-200 cursor-pointer"
          />
          <input
            type="text"
            value={solidFill.color.toUpperCase()}
            onChange={(e) =>
              updateFillAtIndex(selectedFillIndex, { ...solidFill, color: e.target.value })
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
        {fillsListUI}

        <FillTypeSelect value={fillType} onChange={handleTypeChange} />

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
                updateFillAtIndex(selectedFillIndex, { ...linearFill, angle: parseInt(e.target.value) })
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
          onChange={(stops) => updateFillAtIndex(selectedFillIndex, { ...linearFill, stops })}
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
        {fillsListUI}

        <FillTypeSelect value={fillType} onChange={handleTypeChange} />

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
                updateFillAtIndex(selectedFillIndex, { ...radialFill, centerX: parseInt(e.target.value) / 100 })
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
                updateFillAtIndex(selectedFillIndex, { ...radialFill, centerY: parseInt(e.target.value) / 100 })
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
                updateFillAtIndex(selectedFillIndex, { ...radialFill, radius: parseInt(e.target.value) / 100 })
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
          onChange={(stops) => updateFillAtIndex(selectedFillIndex, { ...radialFill, stops })}
        />
      </div>
    )
  }

  // Image fill
  if (fillType === 'image') {
    const imageFill: ImageFill =
      fill?.type === 'image'
        ? fill
        : {
            type: 'image',
            src: '',
            mode: 'fill',
            opacity: 1,
          }

    return (
      <div className="space-y-3">
        {fillsListUI}

        <FillTypeSelect value={fillType} onChange={handleTypeChange} />

        <ImageFillEditor
          fill={imageFill}
          onChange={(newFill) => updateFillAtIndex(selectedFillIndex, newFill)}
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

interface FillTypeSelectProps {
  value: FillTypeOption
  onChange: (value: FillTypeOption) => void
}

function FillTypeSelect({ value, onChange }: FillTypeSelectProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as FillTypeOption)}
      className="w-full px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
    >
      <option value="solid">Сплошная</option>
      <option value="linear-gradient">Линейный градиент</option>
      <option value="radial-gradient">Радиальный градиент</option>
      <option value="image">Изображение</option>
    </select>
  )
}

interface ImageFillEditorProps {
  fill: ImageFill
  onChange: (fill: ImageFill) => void
}

function ImageFillEditor({ fill, onChange }: ImageFillEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string
      onChange({ ...fill, src: dataUrl })
    }
    reader.readAsDataURL(file)
  }

  const modeOptions: { value: ImageFillMode; label: string }[] = [
    { value: 'fill', label: 'Заполнить' },
    { value: 'fit', label: 'Вписать' },
    { value: 'crop', label: 'Обрезать' },
    { value: 'tile', label: 'Мозаика' },
  ]

  return (
    <div className="space-y-3">
      {/* Image preview and select */}
      <div className="flex flex-col gap-2">
        {fill.src ? (
          <div className="relative">
            <img
              src={fill.src}
              alt="Fill preview"
              className="w-full h-24 object-cover rounded border border-neutral-200"
            />
            <button
              onClick={() => onChange({ ...fill, src: '' })}
              className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded hover:bg-red-600"
              title="Удалить изображение"
            >
              <Trash2 size={12} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full h-24 flex flex-col items-center justify-center gap-2 bg-neutral-50 border-2 border-dashed border-neutral-300 rounded hover:border-blue-500 hover:bg-blue-50 transition-colors"
          >
            <ImageIcon size={24} className="text-neutral-400" />
            <span className="text-xs text-neutral-500">Выбрать изображение</span>
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />

        {fill.src && (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full px-3 py-1.5 text-xs bg-neutral-100 hover:bg-neutral-200 rounded transition-colors"
          >
            Заменить изображение
          </button>
        )}
      </div>

      {/* Mode selector */}
      <div>
        <label className="text-xs text-neutral-500 mb-1 block">Режим</label>
        <select
          value={fill.mode}
          onChange={(e) => onChange({ ...fill, mode: e.target.value as ImageFillMode })}
          className="w-full px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
        >
          {modeOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Opacity */}
      <div>
        <label className="text-xs text-neutral-500 mb-1 block">Прозрачность</label>
        <div className="flex items-center gap-2">
          <input
            type="range"
            min="0"
            max="100"
            value={fill.opacity * 100}
            onChange={(e) => onChange({ ...fill, opacity: parseInt(e.target.value) / 100 })}
            className="flex-1"
          />
          <span className="text-sm text-neutral-600 w-12 text-right">
            {Math.round(fill.opacity * 100)}%
          </span>
        </div>
      </div>
    </div>
  )
}
