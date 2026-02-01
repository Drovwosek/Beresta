import { useEditorStore } from '@/stores'
import type { Element } from '@/features/elements/types'
import { GradientEditor } from '@/components/editor/GradientEditor'
import { EffectsEditor } from '@/components/editor/EffectsEditor'
import { AlignmentToolbar } from '@/components/editor/AlignmentToolbar'

export function RightPanel() {
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const elements = useEditorStore((s) => s.elements)
  const updateElement = useEditorStore((s) => s.updateElement)

  const selectedElements = selectedIds
    .map((id) => elements[id])
    .filter(Boolean)

  if (selectedElements.length === 0) {
    return (
      <div className="w-[280px] bg-white border-l border-neutral-200 flex flex-col">
        <div className="p-4 text-center text-sm text-neutral-400">
          Выберите элемент
        </div>
      </div>
    )
  }

  const element = selectedElements[0]
  const multipleSelected = selectedElements.length > 1

  return (
    <div className="w-[280px] bg-white border-l border-neutral-200 flex flex-col overflow-y-auto">
      {/* Header */}
      <div className="px-4 py-3 border-b border-neutral-200">
        <h3 className="text-sm font-medium text-neutral-900">
          {multipleSelected
            ? `${selectedElements.length} объектов`
            : element.name}
        </h3>
        <p className="text-xs text-neutral-500 capitalize">{element.type}</p>
      </div>

      {/* Alignment Tools - показывать только для множественного выбора */}
      {multipleSelected && (
        <Section title="Выравнивание">
          <AlignmentToolbar />
        </Section>
      )}

      {/* Position & Size */}
      <Section title="Позиция">
        <div className="grid grid-cols-2 gap-2">
          <PropertyInput
            label="X"
            value={element.x}
            onChange={(v) => updateElement(element.id, { x: v })}
          />
          <PropertyInput
            label="Y"
            value={element.y}
            onChange={(v) => updateElement(element.id, { y: v })}
          />
          <PropertyInput
            label="W"
            value={element.width}
            onChange={(v) => updateElement(element.id, { width: v })}
          />
          <PropertyInput
            label="H"
            value={element.height}
            onChange={(v) => updateElement(element.id, { height: v })}
          />
        </div>
        <div className="mt-2">
          <PropertyInput
            label="Угол"
            value={element.rotation}
            onChange={(v) => updateElement(element.id, { rotation: v })}
            suffix="°"
          />
        </div>
      </Section>

      {/* Polygon Settings */}
      {element.type === 'polygon' && (
        <Section title="Полигон">
          <div className="space-y-2">
            <label className="text-xs text-neutral-500">Количество сторон</label>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min="3"
                max="12"
                value={element.sides}
                onChange={(e) =>
                  updateElement(element.id, {
                    sides: parseInt(e.target.value),
                  })
                }
                className="flex-1"
              />
              <span className="text-sm text-neutral-600 w-8 text-right">
                {element.sides}
              </span>
            </div>
          </div>
        </Section>
      )}

      {/* Star Settings */}
      {element.type === 'star' && (
        <Section title="Звезда">
          <div className="space-y-3">
            <div>
              <label className="text-xs text-neutral-500">Количество лучей</label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="3"
                  max="12"
                  value={element.numPoints}
                  onChange={(e) =>
                    updateElement(element.id, {
                      numPoints: parseInt(e.target.value),
                    })
                  }
                  className="flex-1"
                />
                <span className="text-sm text-neutral-600 w-8 text-right">
                  {element.numPoints}
                </span>
              </div>
            </div>
            <div>
              <label className="text-xs text-neutral-500">Внутренний радиус</label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={element.innerRadius * 100}
                  onChange={(e) =>
                    updateElement(element.id, {
                      innerRadius: parseInt(e.target.value) / 100,
                    })
                  }
                  className="flex-1"
                />
                <span className="text-sm text-neutral-600 w-12 text-right">
                  {Math.round(element.innerRadius * 100)}%
                </span>
              </div>
            </div>
          </div>
        </Section>
      )}

      {/* Arc Settings */}
      {element.type === 'arc' && (
        <Section title="Дуга">
          <div className="space-y-3">
            <div>
              <label className="text-xs text-neutral-500">Начальный угол</label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0"
                  max="360"
                  value={element.startAngle}
                  onChange={(e) =>
                    updateElement(element.id, {
                      startAngle: parseInt(e.target.value),
                    })
                  }
                  className="flex-1"
                />
                <span className="text-sm text-neutral-600 w-12 text-right">
                  {element.startAngle}°
                </span>
              </div>
            </div>
            <div>
              <label className="text-xs text-neutral-500">Конечный угол</label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0"
                  max="360"
                  value={element.endAngle}
                  onChange={(e) =>
                    updateElement(element.id, {
                      endAngle: parseInt(e.target.value),
                    })
                  }
                  className="flex-1"
                />
                <span className="text-sm text-neutral-600 w-12 text-right">
                  {element.endAngle}°
                </span>
              </div>
            </div>
            <div>
              <label className="text-xs text-neutral-500">Внутренний радиус (donut)</label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={element.innerRadius * 100}
                  onChange={(e) =>
                    updateElement(element.id, {
                      innerRadius: parseInt(e.target.value) / 100,
                    })
                  }
                  className="flex-1"
                />
                <span className="text-sm text-neutral-600 w-12 text-right">
                  {Math.round(element.innerRadius * 100)}%
                </span>
              </div>
            </div>
          </div>
        </Section>
      )}

      {/* Text Settings */}
      {element.type === 'text' && (
        <Section title="Текст">
          <div className="space-y-3">
            <div>
              <label className="text-xs text-neutral-500 mb-1 block">Содержание</label>
              <textarea
                value={element.text}
                onChange={(e) =>
                  updateElement(element.id, { text: e.target.value })
                }
                className="w-full px-2 py-1 text-sm bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none resize-none"
                rows={3}
              />
            </div>
            <div>
              <label className="text-xs text-neutral-500 mb-1 block">Шрифт</label>
              <select
                value={element.textStyle.fontFamily}
                onChange={(e) =>
                  updateElement(element.id, {
                    textStyle: { ...element.textStyle, fontFamily: e.target.value },
                  })
                }
                className="w-full px-2 py-1 text-sm bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
              >
                <option value="Inter">Inter</option>
                <option value="Arial">Arial</option>
                <option value="Helvetica">Helvetica</option>
                <option value="Times New Roman">Times New Roman</option>
                <option value="Georgia">Georgia</option>
                <option value="Courier New">Courier New</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-neutral-500 mb-1 block">Размер</label>
                <input
                  type="number"
                  value={element.textStyle.fontSize}
                  onChange={(e) =>
                    updateElement(element.id, {
                      textStyle: {
                        ...element.textStyle,
                        fontSize: parseInt(e.target.value) || 16,
                      },
                    })
                  }
                  className="w-full px-2 py-1 text-sm bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-neutral-500 mb-1 block">Вес</label>
                <select
                  value={element.textStyle.fontWeight}
                  onChange={(e) =>
                    updateElement(element.id, {
                      textStyle: {
                        ...element.textStyle,
                        fontWeight: parseInt(e.target.value) as any,
                      },
                    })
                  }
                  className="w-full px-2 py-1 text-sm bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
                >
                  <option value="400">Regular</option>
                  <option value="500">Medium</option>
                  <option value="600">Semi Bold</option>
                  <option value="700">Bold</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs text-neutral-500 mb-1 block">Выравнивание</label>
              <div className="grid grid-cols-3 gap-1">
                {(['left', 'center', 'right'] as const).map((align) => (
                  <button
                    key={align}
                    onClick={() =>
                      updateElement(element.id, {
                        textStyle: { ...element.textStyle, textAlign: align },
                      })
                    }
                    className={`px-2 py-1 text-xs rounded ${
                      element.textStyle.textAlign === align
                        ? 'bg-blue-500 text-white'
                        : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                    }`}
                  >
                    {align === 'left' ? 'Слева' : align === 'center' ? 'Центр' : 'Справа'}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-neutral-500 mb-1 block">Высота строки</label>
                <input
                  type="number"
                  step="0.1"
                  value={element.textStyle.lineHeight}
                  onChange={(e) =>
                    updateElement(element.id, {
                      textStyle: {
                        ...element.textStyle,
                        lineHeight: parseFloat(e.target.value) || 1.2,
                      },
                    })
                  }
                  className="w-full px-2 py-1 text-sm bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-neutral-500 mb-1 block">Межбуквенное</label>
                <input
                  type="number"
                  step="0.1"
                  value={element.textStyle.letterSpacing}
                  onChange={(e) =>
                    updateElement(element.id, {
                      textStyle: {
                        ...element.textStyle,
                        letterSpacing: parseFloat(e.target.value) || 0,
                      },
                    })
                  }
                  className="w-full px-2 py-1 text-sm bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </Section>
      )}

      {/* Fill */}
      <Section title="Заливка">
        <GradientEditor
          fills={element.fills}
          onChange={(fills) => updateElement(element.id, { fills })}
        />
      </Section>

      {/* Stroke */}
      <Section title="Обводка">
        <StrokeEditor
          strokes={element.strokes}
          onChange={(strokes) => updateElement(element.id, { strokes })}
        />
      </Section>

      {/* Effects */}
      <Section title="Эффекты">
        <EffectsEditor
          effects={element.effects || []}
          onChange={(effects) => updateElement(element.id, { effects })}
        />
      </Section>

      {/* Blend Mode */}
      <Section title="Режим наложения">
        <select
          value={element.blendMode}
          onChange={(e) =>
            updateElement(element.id, {
              blendMode: e.target.value as any,
            })
          }
          className="w-full px-2 py-1 text-sm bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
        >
          <option value="normal">Обычный</option>
          <option value="multiply">Умножение</option>
          <option value="screen">Экран</option>
          <option value="overlay">Перекрытие</option>
          <option value="darken">Затемнение</option>
          <option value="lighten">Осветление</option>
        </select>
      </Section>

      {/* Opacity */}
      <Section title="Прозрачность">
        <div className="flex items-center gap-2">
          <input
            type="range"
            min="0"
            max="100"
            value={element.opacity * 100}
            onChange={(e) =>
              updateElement(element.id, {
                opacity: parseInt(e.target.value) / 100,
              })
            }
            className="flex-1"
          />
          <span className="text-sm text-neutral-600 w-10 text-right">
            {Math.round(element.opacity * 100)}%
          </span>
        </div>
      </Section>
    </div>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="px-4 py-3 border-b border-neutral-100">
      <h4 className="text-xs font-medium text-neutral-500 uppercase tracking-wide mb-2">
        {title}
      </h4>
      {children}
    </div>
  )
}

interface PropertyInputProps {
  label: string
  value: number
  onChange: (value: number) => void
  suffix?: string
}

function PropertyInput({ label, value, onChange, suffix }: PropertyInputProps) {
  return (
    <div className="flex items-center gap-1">
      <label className="text-xs text-neutral-500 w-4">{label}</label>
      <div className="flex-1 relative">
        <input
          type="number"
          value={Math.round(value * 100) / 100}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          className="w-full px-2 py-1 text-sm bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
        />
        {suffix && (
          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-neutral-400">
            {suffix}
          </span>
        )}
      </div>
    </div>
  )
}


interface StrokeEditorProps {
  strokes: Element['strokes']
  onChange: (strokes: Element['strokes']) => void
}

function StrokeEditor({ strokes, onChange }: StrokeEditorProps) {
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
