import type { Element } from '@/features/elements/types'
import { PropertyInput } from './PropertyInput'

interface StrokeEditorProps {
  strokes: Element['strokes']
  onChange: (strokes: Element['strokes']) => void
}

export function StrokeEditor({ strokes, onChange }: StrokeEditorProps) {
  const stroke = strokes[0]

  const handleColorChange = (color: string) => {
    if (stroke) {
      onChange([{ ...stroke, color }])
    } else {
      onChange([
        {
          color,
          width: 1,
          opacity: 1,
          align: 'center',
          cap: 'round',
          join: 'round',
        },
      ])
    }
  }

  const handleWidthChange = (width: number) => {
    if (stroke) {
      onChange([{ ...stroke, width }])
    }
  }

  const handleDashChange = (enabled: boolean) => {
    if (stroke) {
      if (enabled) {
        onChange([{ ...stroke, dash: [10, 5] }])
      } else {
        const { dash, ...rest } = stroke
        onChange([rest as any])
      }
    }
  }

  const handleDashLengthChange = (value: number) => {
    if (stroke) {
      const gap = stroke.dash?.[1] || 5
      onChange([{ ...stroke, dash: [value, gap] }])
    }
  }

  const handleDashGapChange = (value: number) => {
    if (stroke) {
      const length = stroke.dash?.[0] || 10
      onChange([{ ...stroke, dash: [length, value] }])
    }
  }

  if (!stroke) {
    return (
      <button
        onClick={() =>
          onChange([
            {
              color: '#000000',
              width: 1,
              opacity: 1,
              align: 'center',
              cap: 'round',
              join: 'round',
            },
          ])
        }
        className="text-sm text-blue-600 hover:text-blue-700"
      >
        + Добавить обводку
      </button>
    )
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={stroke.color}
          onChange={(e) => handleColorChange(e.target.value)}
          className="w-8 h-8 rounded border border-neutral-200 cursor-pointer"
        />
        <input
          type="text"
          value={stroke.color.toUpperCase()}
          onChange={(e) => handleColorChange(e.target.value)}
          className="flex-1 px-2 py-1 text-sm bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
        />
      </div>
      <PropertyInput
        label="Толщина"
        value={stroke.width}
        onChange={handleWidthChange}
      />

      {/* Dashed stroke */}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={!!stroke.dash}
          onChange={(e) => handleDashChange(e.target.checked)}
          className="w-4 h-4"
        />
        <label className="text-xs text-neutral-500">Пунктир</label>
      </div>

      {stroke.dash && (
        <div className="grid grid-cols-2 gap-2 pl-6">
          <PropertyInput
            label="Длина"
            value={stroke.dash[0]}
            onChange={handleDashLengthChange}
          />
          <PropertyInput
            label="Пробел"
            value={stroke.dash[1] || 5}
            onChange={handleDashGapChange}
          />
        </div>
      )}
    </div>
  )
}
