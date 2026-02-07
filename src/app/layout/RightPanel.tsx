import { useState } from 'react'
import { useEditorStore } from '@/stores'
import type { Element, InstanceElement, ComponentElement, ComponentSetElement, FrameElement, LayoutConstraints, LayoutGrid as LayoutGridType_, LayoutGridType, UniformGrid, ColumnGrid, RowGrid, CornerRadius } from '@/features/elements/types'
import { DEFAULT_CONSTRAINTS } from '@/features/elements/types'
import { GradientEditor } from '@/components/editor/GradientEditor'
import { EffectsEditor } from '@/components/editor/EffectsEditor'
import { AlignmentToolbar } from '@/components/editor/AlignmentToolbar'
import { PrototypePanel } from '@/components/editor/PrototypePanel'
import { VariableBindButton } from '@/components/editor/VariableBindButton'
import { CodePanel } from '@/components/editor/CodePanel'
import { Combine, Minus, Maximize2, X, Layers, Scan, EyeOff, Eye, Trash2, Component, Copy, Unlink, RotateCcw, Palette, Zap, Code, Grid, Plus, LayoutGrid, AlignHorizontalJustifyStart, AlignVerticalJustifyStart, WrapText, MoveHorizontal, MoveVertical, Columns, Rows, Italic, Underline, Strikethrough, List, ListOrdered, Pilcrow, Link, Link2Off } from 'lucide-react'
import { cn } from '@/lib/utils'

type RightPanelTab = 'design' | 'prototype' | 'code'

export function RightPanel() {
  const [activeTab, setActiveTab] = useState<RightPanelTab>('design')
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const elements = useEditorStore((s) => s.elements)
  const updateElement = useEditorStore((s) => s.updateElement)

  const selectedElements = selectedIds
    .map((id) => elements[id])
    .filter(Boolean)

  // Show tabs always
  return (
    <div className="w-[280px] bg-white border-l border-neutral-200 flex flex-col">
      {/* Tabs */}
      <div className="flex border-b border-neutral-200">
        <button
          onClick={() => setActiveTab('design')}
          className={cn(
            'flex-1 flex items-center justify-center gap-1 px-2 py-2 text-xs transition-colors',
            activeTab === 'design'
              ? 'bg-white text-blue-600 border-b-2 border-blue-600'
              : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
          )}
        >
          <Palette size={14} />
          <span>Дизайн</span>
        </button>
        <button
          onClick={() => setActiveTab('prototype')}
          className={cn(
            'flex-1 flex items-center justify-center gap-1 px-2 py-2 text-xs transition-colors',
            activeTab === 'prototype'
              ? 'bg-white text-blue-600 border-b-2 border-blue-600'
              : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
          )}
        >
          <Zap size={14} />
          <span>Прототип</span>
        </button>
        <button
          onClick={() => setActiveTab('code')}
          className={cn(
            'flex-1 flex items-center justify-center gap-1 px-2 py-2 text-xs transition-colors',
            activeTab === 'code'
              ? 'bg-white text-blue-600 border-b-2 border-blue-600'
              : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
          )}
        >
          <Code size={14} />
          <span>Код</span>
        </button>
      </div>

      {/* Prototype Tab Content */}
      {activeTab === 'prototype' && (
        <PrototypePanel />
      )}

      {/* Code Tab Content */}
      {activeTab === 'code' && (
        <CodePanel />
      )}

      {/* Design Tab Content */}
      {activeTab === 'design' && (
        <DesignPanel
          selectedElements={selectedElements}
          updateElement={updateElement}
        />
      )}
    </div>
  )
}

interface DesignPanelProps {
  selectedElements: Element[]
  updateElement: (id: string, updates: Partial<Element>) => void
}

function DesignPanel({ selectedElements, updateElement }: DesignPanelProps) {
  if (selectedElements.length === 0) {
    return (
      <div className="p-4 text-center text-sm text-neutral-400">
        Выберите элемент
      </div>
    )
  }

  const element = selectedElements[0]
  const multipleSelected = selectedElements.length > 1

  return (
    <div className="flex-1 overflow-y-auto">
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

      {/* Boolean Operations - показывать только для множественного выбора */}
      {multipleSelected && <BooleanToolbar />}

      {/* Create Component - показывать для любого выбора */}
      <ComponentToolbar />

      {/* Component controls - показывать если выбран компонент */}
      {!multipleSelected && element.type === 'component' && (
        <ComponentControls element={element as ComponentElement} />
      )}

      {/* Instance controls - показывать если выбран экземпляр */}
      {!multipleSelected && element.type === 'instance' && (
        <InstanceControls element={element as InstanceElement} />
      )}

      {/* ComponentSet controls - показывать если выбран ComponentSet */}
      {!multipleSelected && element.type === 'component-set' && (
        <ComponentSetControls element={element as ComponentSetElement} />
      )}

      {/* Combine as Variants - показывать если выбрано несколько компонентов */}
      {multipleSelected && selectedElements.every((el) => el.type === 'component') && (
        <CombineAsVariantsToolbar componentIds={selectedElements.map((el) => el.id)} />
      )}

      {/* Auto Layout - показывать для фреймов */}
      {!multipleSelected && element.type === 'frame' && (
        <AutoLayoutControls element={element as FrameElement} />
      )}

      {/* Layout Grids - показывать для фреймов */}
      {!multipleSelected && element.type === 'frame' && (
        <LayoutGridsControls element={element as FrameElement} />
      )}

      {/* Clip Content - показывать для фреймов */}
      {!multipleSelected && element.type === 'frame' && (
        <Section title="Обрезка содержимого">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={(element as FrameElement).clipContent}
              onChange={(e) =>
                updateElement(element.id, {
                  clipContent: e.target.checked,
                })
              }
              className="w-4 h-4 rounded border-neutral-300 text-blue-500 focus:ring-blue-500 focus:ring-offset-0"
            />
            <span className="text-neutral-700">Обрезать по границам фрейма</span>
          </label>
        </Section>
      )}

      {/* Constraints - показывать для элементов внутри фрейма */}
      {!multipleSelected && element.parentId && (
        <ConstraintsControls element={element} />
      )}

      {/* Use as Mask - показывать только для множественного выбора */}
      {multipleSelected && <MaskToolbar />}

      {/* Mask controls - показывать если элемент имеет маску */}
      {!multipleSelected && element.maskId && (
        <MaskControls elementId={element.id} maskId={element.maskId} />
      )}

      {/* Flatten для одиночного выбора (не path) */}
      {!multipleSelected && ['polygon', 'star', 'rectangle', 'ellipse', 'arc'].includes(element.type) && (
        <FlattenButton />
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
        </div>
        {/* Width, Height with Lock Aspect Ratio */}
        <div className="mt-2 flex items-end gap-2">
          <div className="flex-1">
            <PropertyInput
              label="W"
              value={element.width}
              onChange={(v) => {
                if (element.lockAspectRatio && element.height > 0) {
                  const aspectRatio = element.width / element.height
                  updateElement(element.id, { width: v, height: Math.round(v / aspectRatio) })
                } else {
                  updateElement(element.id, { width: v })
                }
              }}
            />
          </div>
          <button
            onClick={() => updateElement(element.id, { lockAspectRatio: !element.lockAspectRatio })}
            className={cn(
              'p-2 mb-1 rounded transition-colors',
              element.lockAspectRatio
                ? 'text-blue-600 hover:bg-blue-50'
                : 'text-neutral-400 hover:bg-neutral-100'
            )}
            title={element.lockAspectRatio ? 'Разблокировать пропорции' : 'Заблокировать пропорции'}
          >
            {element.lockAspectRatio ? <Link size={16} /> : <Link2Off size={16} />}
          </button>
          <div className="flex-1">
            <PropertyInput
              label="H"
              value={element.height}
              onChange={(v) => {
                if (element.lockAspectRatio && element.width > 0) {
                  const aspectRatio = element.width / element.height
                  updateElement(element.id, { height: v, width: Math.round(v * aspectRatio) })
                } else {
                  updateElement(element.id, { height: v })
                }
              }}
            />
          </div>
        </div>
        <div className="mt-2">
          <PropertyInput
            label="Угол"
            value={element.rotation}
            onChange={(v) => updateElement(element.id, { rotation: v })}
            suffix="°"
          />
        </div>
        <div className="mt-2 flex gap-2">
          <button
            onClick={() => updateElement(element.id, { scaleX: -element.scaleX })}
            className="flex-1 px-3 py-1.5 text-xs bg-neutral-100 text-neutral-700 rounded hover:bg-neutral-200 transition-colors"
            title="Отразить по горизонтали"
          >
            ↔ Flip H
          </button>
          <button
            onClick={() => updateElement(element.id, { scaleY: -element.scaleY })}
            className="flex-1 px-3 py-1.5 text-xs bg-neutral-100 text-neutral-700 rounded hover:bg-neutral-200 transition-colors"
            title="Отразить по вертикали"
          >
            ↕ Flip V
          </button>
        </div>
      </Section>

      {/* Corner Radius - показывать для rectangle, frame */}
      {!multipleSelected && ['rectangle', 'frame'].includes(element.type) && (
        <Section title="Радиус углов">
          <CornerRadiusControls
            element={element as any}
            updateElement={updateElement}
          />
        </Section>
      )}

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

            {/* Font Style & Decoration */}
            <div>
              <label className="text-xs text-neutral-500 mb-1 block">Стиль текста</label>
              <div className="flex gap-1">
                <button
                  onClick={() =>
                    updateElement(element.id, {
                      textStyle: {
                        ...element.textStyle,
                        fontStyle: element.textStyle.fontStyle === 'italic' ? 'normal' : 'italic',
                      },
                    })
                  }
                  className={`p-1.5 rounded ${
                    element.textStyle.fontStyle === 'italic'
                      ? 'bg-blue-500 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                  title="Курсив"
                >
                  <Italic size={14} />
                </button>
                <button
                  onClick={() =>
                    updateElement(element.id, {
                      textStyle: {
                        ...element.textStyle,
                        textDecoration: element.textStyle.textDecoration === 'underline' ? 'none' : 'underline',
                      },
                    })
                  }
                  className={`p-1.5 rounded ${
                    element.textStyle.textDecoration === 'underline'
                      ? 'bg-blue-500 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                  title="Подчёркивание"
                >
                  <Underline size={14} />
                </button>
                <button
                  onClick={() =>
                    updateElement(element.id, {
                      textStyle: {
                        ...element.textStyle,
                        textDecoration: element.textStyle.textDecoration === 'line-through' ? 'none' : 'line-through',
                      },
                    })
                  }
                  className={`p-1.5 rounded ${
                    element.textStyle.textDecoration === 'line-through'
                      ? 'bg-blue-500 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                  title="Зачёркивание"
                >
                  <Strikethrough size={14} />
                </button>
              </div>
            </div>

            {/* Text Case */}
            <div>
              <label className="text-xs text-neutral-500 mb-1 block">Регистр</label>
              <div className="flex gap-1">
                {([
                  { value: 'none', label: 'Aa', title: 'Обычный' },
                  { value: 'uppercase', label: 'AA', title: 'Верхний' },
                  { value: 'lowercase', label: 'aa', title: 'Нижний' },
                  { value: 'capitalize', label: 'Aa', title: 'Каждое слово' },
                ] as const).map((caseOption) => (
                  <button
                    key={caseOption.value}
                    onClick={() =>
                      updateElement(element.id, {
                        textStyle: {
                          ...element.textStyle,
                          textCase: caseOption.value,
                        },
                      })
                    }
                    className={`px-2 py-1 text-xs rounded ${
                      (element.textStyle.textCase || 'none') === caseOption.value
                        ? 'bg-blue-500 text-white'
                        : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                    }`}
                    title={caseOption.title}
                  >
                    {caseOption.label}
                  </button>
                ))}
              </div>
            </div>

            {/* List Type */}
            <div>
              <label className="text-xs text-neutral-500 mb-1 block">Список</label>
              <div className="flex gap-1">
                <button
                  onClick={() =>
                    updateElement(element.id, {
                      textStyle: {
                        ...element.textStyle,
                        listType: 'none',
                      },
                    })
                  }
                  className={`px-2 py-1 text-xs rounded ${
                    (element.textStyle.listType || 'none') === 'none'
                      ? 'bg-blue-500 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                  title="Без списка"
                >
                  <Pilcrow size={14} />
                </button>
                <button
                  onClick={() =>
                    updateElement(element.id, {
                      textStyle: {
                        ...element.textStyle,
                        listType: 'bullet',
                      },
                    })
                  }
                  className={`px-2 py-1 text-xs rounded ${
                    (element.textStyle.listType || 'none') === 'bullet'
                      ? 'bg-blue-500 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                  title="Маркированный"
                >
                  <List size={14} />
                </button>
                <button
                  onClick={() =>
                    updateElement(element.id, {
                      textStyle: {
                        ...element.textStyle,
                        listType: 'numbered',
                      },
                    })
                  }
                  className={`px-2 py-1 text-xs rounded ${
                    (element.textStyle.listType || 'none') === 'numbered'
                      ? 'bg-blue-500 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                  title="Нумерованный"
                >
                  <ListOrdered size={14} />
                </button>
              </div>
            </div>

            {/* Paragraph Settings */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-neutral-500 mb-1 block">Отступ абзаца</label>
                <input
                  type="number"
                  value={element.textStyle.paragraphSpacing || 0}
                  onChange={(e) =>
                    updateElement(element.id, {
                      textStyle: {
                        ...element.textStyle,
                        paragraphSpacing: parseInt(e.target.value) || 0,
                      },
                    })
                  }
                  className="w-full px-2 py-1 text-sm bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-neutral-500 mb-1 block">Красная строка</label>
                <input
                  type="number"
                  value={element.textStyle.paragraphIndent || 0}
                  onChange={(e) =>
                    updateElement(element.id, {
                      textStyle: {
                        ...element.textStyle,
                        paragraphIndent: parseInt(e.target.value) || 0,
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
          elementId={element.id}
        />
      </Section>

      {/* Stroke */}
      <Section title="Обводка">
        <StrokeEditor
          strokes={element.strokes}
          onChange={(strokes) => updateElement(element.id, { strokes })}
          elementId={element.id}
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
          {/* Normal */}
          <option value="normal">Обычный</option>

          {/* Darken Modes */}
          <optgroup label="Затемнение">
            <option value="darken">Затемнение</option>
            <option value="multiply">Умножение</option>
            <option value="color-burn">Затемнение основы</option>
          </optgroup>

          {/* Lighten Modes */}
          <optgroup label="Осветление">
            <option value="lighten">Осветление</option>
            <option value="screen">Экран</option>
            <option value="color-dodge">Осветление основы</option>
            <option value="add">Добавление</option>
          </optgroup>

          {/* Contrast Modes */}
          <optgroup label="Контраст">
            <option value="overlay">Перекрытие</option>
            <option value="soft-light">Мягкий свет</option>
            <option value="hard-light">Жёсткий свет</option>
          </optgroup>

          {/* Inversion Modes */}
          <optgroup label="Инверсия">
            <option value="difference">Разница</option>
            <option value="exclusion">Исключение</option>
          </optgroup>

          {/* Component Modes */}
          <optgroup label="Компонент">
            <option value="hue">Цветовой тон</option>
            <option value="saturation">Насыщенность</option>
            <option value="color">Цветность</option>
            <option value="luminosity">Яркость</option>
          </optgroup>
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
  elementId?: string
}

function StrokeEditor({ strokes, onChange, elementId }: StrokeEditorProps) {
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
        {elementId && (
          <VariableBindButton
            elementId={elementId}
            property="strokes[0].color"
            filterType="color"
          />
        )}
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

function BooleanToolbar() {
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

function FlattenButton() {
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

function MaskToolbar() {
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

function MaskControls({ elementId, maskId }: MaskControlsProps) {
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

function ComponentToolbar() {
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

function ComponentControls({ element }: ComponentControlsProps) {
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

function InstanceControls({ element }: InstanceControlsProps) {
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

        {/* Instance Swap dropdown */}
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

function CombineAsVariantsToolbar({ componentIds }: CombineAsVariantsToolbarProps) {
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

interface ComponentSetControlsProps {
  element: ComponentSetElement
}

interface AutoLayoutControlsProps {
  element: FrameElement
}

function AutoLayoutControls({ element }: AutoLayoutControlsProps) {
  const enableAutoLayout = useEditorStore((s) => s.enableAutoLayout)
  const disableAutoLayout = useEditorStore((s) => s.disableAutoLayout)
  const updateAutoLayoutSettings = useEditorStore((s) => s.updateAutoLayoutSettings)

  const autoLayout = element.autoLayout
  const isEnabled = autoLayout?.enabled ?? false

  const handleToggleAutoLayout = () => {
    if (isEnabled) {
      disableAutoLayout(element.id)
    } else {
      enableAutoLayout(element.id)
    }
  }

  return (
    <Section title="Auto Layout">
      <div className="space-y-3">
        {/* Toggle Auto Layout */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LayoutGrid size={14} className="text-blue-600" />
            <span className="text-sm">Auto Layout</span>
          </div>
          <button
            onClick={handleToggleAutoLayout}
            className={cn(
              'px-2 py-1 text-xs rounded transition-colors',
              isEnabled
                ? 'bg-blue-500 text-white'
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            )}
          >
            {isEnabled ? 'Включен' : 'Выключен'}
          </button>
        </div>

        {isEnabled && autoLayout && (
          <>
            {/* Direction */}
            <div className="space-y-1">
              <span className="text-xs text-neutral-500">Направление</span>
              <div className="grid grid-cols-2 gap-1">
                <button
                  onClick={() => updateAutoLayoutSettings(element.id, { direction: 'horizontal' })}
                  className={cn(
                    'flex items-center justify-center gap-1 px-2 py-1 text-xs rounded',
                    autoLayout.direction === 'horizontal'
                      ? 'bg-blue-500 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  )}
                >
                  <AlignHorizontalJustifyStart size={12} />
                  Гориз.
                </button>
                <button
                  onClick={() => updateAutoLayoutSettings(element.id, { direction: 'vertical' })}
                  className={cn(
                    'flex items-center justify-center gap-1 px-2 py-1 text-xs rounded',
                    autoLayout.direction === 'vertical'
                      ? 'bg-blue-500 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  )}
                >
                  <AlignVerticalJustifyStart size={12} />
                  Верт.
                </button>
              </div>
            </div>

            {/* Gap */}
            <div className="space-y-1">
              <span className="text-xs text-neutral-500">Отступ между элементами</span>
              <input
                type="number"
                min="0"
                value={autoLayout.gap}
                onChange={(e) => updateAutoLayoutSettings(element.id, { gap: parseInt(e.target.value) || 0 })}
                className="w-full px-2 py-1 text-sm bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Padding */}
            <div className="space-y-1">
              <span className="text-xs text-neutral-500">Padding</span>
              <div className="grid grid-cols-4 gap-1">
                <input
                  type="number"
                  min="0"
                  placeholder="T"
                  value={autoLayout.padding.top}
                  onChange={(e) =>
                    updateAutoLayoutSettings(element.id, {
                      padding: { ...autoLayout.padding, top: parseInt(e.target.value) || 0 },
                    })
                  }
                  className="w-full px-1 py-1 text-xs text-center bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
                  title="Top"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="R"
                  value={autoLayout.padding.right}
                  onChange={(e) =>
                    updateAutoLayoutSettings(element.id, {
                      padding: { ...autoLayout.padding, right: parseInt(e.target.value) || 0 },
                    })
                  }
                  className="w-full px-1 py-1 text-xs text-center bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
                  title="Right"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="B"
                  value={autoLayout.padding.bottom}
                  onChange={(e) =>
                    updateAutoLayoutSettings(element.id, {
                      padding: { ...autoLayout.padding, bottom: parseInt(e.target.value) || 0 },
                    })
                  }
                  className="w-full px-1 py-1 text-xs text-center bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
                  title="Bottom"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="L"
                  value={autoLayout.padding.left}
                  onChange={(e) =>
                    updateAutoLayoutSettings(element.id, {
                      padding: { ...autoLayout.padding, left: parseInt(e.target.value) || 0 },
                    })
                  }
                  className="w-full px-1 py-1 text-xs text-center bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
                  title="Left"
                />
              </div>
            </div>

            {/* Primary Axis Alignment */}
            <div className="space-y-1">
              <span className="text-xs text-neutral-500">Распределение</span>
              <select
                value={autoLayout.primaryAxisAlignment}
                onChange={(e) =>
                  updateAutoLayoutSettings(element.id, {
                    primaryAxisAlignment: e.target.value as 'packed' | 'space-between' | 'space-around',
                  })
                }
                className="w-full px-2 py-1 text-sm bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
              >
                <option value="packed">В начале</option>
                <option value="space-between">Между</option>
                <option value="space-around">Вокруг</option>
              </select>
            </div>

            {/* Counter Axis Alignment */}
            <div className="space-y-1">
              <span className="text-xs text-neutral-500">Выравнивание</span>
              <select
                value={autoLayout.counterAxisAlignment}
                onChange={(e) =>
                  updateAutoLayoutSettings(element.id, {
                    counterAxisAlignment: e.target.value as 'start' | 'center' | 'end' | 'stretch',
                  })
                }
                className="w-full px-2 py-1 text-sm bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
              >
                <option value="start">В начале</option>
                <option value="center">По центру</option>
                <option value="end">В конце</option>
                <option value="stretch">Растянуть</option>
              </select>
            </div>

            {/* Wrap */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <WrapText size={14} />
                <span className="text-xs text-neutral-600">Перенос (Wrap)</span>
              </div>
              <button
                onClick={() => updateAutoLayoutSettings(element.id, { wrap: !autoLayout.wrap })}
                className={cn(
                  'px-2 py-1 text-xs rounded transition-colors',
                  autoLayout.wrap
                    ? 'bg-blue-500 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                )}
              >
                {autoLayout.wrap ? 'Вкл' : 'Выкл'}
              </button>
            </div>

            {/* Stacking Order */}
            <div className="space-y-1">
              <span className="text-xs text-neutral-500">Порядок слоёв</span>
              <div className="grid grid-cols-2 gap-1">
                <button
                  onClick={() => updateAutoLayoutSettings(element.id, { stackingOrder: 'first-on-top' })}
                  className={cn(
                    'px-2 py-1 text-xs rounded',
                    autoLayout.stackingOrder === 'first-on-top'
                      ? 'bg-blue-500 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  )}
                >
                  Первый сверху
                </button>
                <button
                  onClick={() => updateAutoLayoutSettings(element.id, { stackingOrder: 'last-on-top' })}
                  className={cn(
                    'px-2 py-1 text-xs rounded',
                    autoLayout.stackingOrder === 'last-on-top'
                      ? 'bg-blue-500 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  )}
                >
                  Последний сверху
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </Section>
  )
}

interface ConstraintsControlsProps {
  element: Element
}

function ConstraintsControls({ element }: ConstraintsControlsProps) {
  const updateConstraints = useEditorStore((s) => s.updateConstraints)

  const constraints = element.constraints || DEFAULT_CONSTRAINTS

  type HConstraint = LayoutConstraints['horizontal']
  type VConstraint = LayoutConstraints['vertical']

  const horizontalOptions: { value: HConstraint; label: string }[] = [
    { value: 'left', label: 'Лево' },
    { value: 'right', label: 'Право' },
    { value: 'left-right', label: 'Лево и право' },
    { value: 'center', label: 'Центр' },
    { value: 'scale', label: 'Масштаб' },
  ]

  const verticalOptions: { value: VConstraint; label: string }[] = [
    { value: 'top', label: 'Верх' },
    { value: 'bottom', label: 'Низ' },
    { value: 'top-bottom', label: 'Верх и низ' },
    { value: 'center', label: 'Центр' },
    { value: 'scale', label: 'Масштаб' },
  ]

  return (
    <Section title="Constraints">
      <div className="space-y-3">
        {/* Visual constraint indicator */}
        <div className="flex justify-center">
          <ConstraintVisual constraints={constraints} />
        </div>

        {/* Horizontal constraint */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <MoveHorizontal size={12} className="text-neutral-500" />
            <span className="text-xs text-neutral-500">Горизонталь</span>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {horizontalOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => updateConstraints(element.id, { horizontal: opt.value })}
                className={cn(
                  'px-1 py-1 text-[10px] rounded transition-colors truncate',
                  constraints.horizontal === opt.value
                    ? 'bg-blue-500 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                )}
                title={opt.label}
              >
                {opt.label.slice(0, 4)}
              </button>
            ))}
          </div>
        </div>

        {/* Vertical constraint */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <MoveVertical size={12} className="text-neutral-500" />
            <span className="text-xs text-neutral-500">Вертикаль</span>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {verticalOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => updateConstraints(element.id, { vertical: opt.value })}
                className={cn(
                  'px-1 py-1 text-[10px] rounded transition-colors truncate',
                  constraints.vertical === opt.value
                    ? 'bg-blue-500 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                )}
                title={opt.label}
              >
                {opt.label.slice(0, 4)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Section>
  )
}

// Visual constraint indicator (like in Figma)
function ConstraintVisual({ constraints }: { constraints: LayoutConstraints }) {
  const getHorizontalLines = () => {
    switch (constraints.horizontal) {
      case 'left':
        return { left: true, right: false }
      case 'right':
        return { left: false, right: true }
      case 'left-right':
        return { left: true, right: true }
      case 'center':
        return { left: false, right: false, centerH: true }
      case 'scale':
        return { left: true, right: true, scale: true }
      default:
        return { left: true, right: false }
    }
  }

  const getVerticalLines = () => {
    switch (constraints.vertical) {
      case 'top':
        return { top: true, bottom: false }
      case 'bottom':
        return { top: false, bottom: true }
      case 'top-bottom':
        return { top: true, bottom: true }
      case 'center':
        return { top: false, bottom: false, centerV: true }
      case 'scale':
        return { top: true, bottom: true, scale: true }
      default:
        return { top: true, bottom: false }
    }
  }

  const h = getHorizontalLines()
  const v = getVerticalLines()

  return (
    <div className="w-16 h-16 border-2 border-neutral-300 rounded relative bg-neutral-50">
      {/* Inner box representing the element */}
      <div className="absolute inset-4 border-2 border-blue-500 rounded-sm bg-blue-100">
        {/* Horizontal constraint lines */}
        {h.left && (
          <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-full w-4 h-0.5 bg-blue-500" />
        )}
        {h.right && (
          <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-full w-4 h-0.5 bg-blue-500" />
        )}
        {h.centerH && (
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-blue-500" />
        )}

        {/* Vertical constraint lines */}
        {v.top && (
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full w-0.5 h-4 bg-blue-500" />
        )}
        {v.bottom && (
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full w-0.5 h-4 bg-blue-500" />
        )}
      </div>
    </div>
  )
}

interface LayoutGridsControlsProps {
  element: FrameElement
}

function LayoutGridsControls({ element }: LayoutGridsControlsProps) {
  const addLayoutGrid = useEditorStore((s) => s.addLayoutGrid)
  const updateLayoutGrid = useEditorStore((s) => s.updateLayoutGrid)
  const removeLayoutGrid = useEditorStore((s) => s.removeLayoutGrid)
  const toggleLayoutGridVisibility = useEditorStore((s) => s.toggleLayoutGridVisibility)

  const grids = element.layoutGrids || []

  const handleAddGrid = (type: LayoutGridType) => {
    addLayoutGrid(element.id, type)
  }

  return (
    <Section title="Layout Grid">
      <div className="space-y-3">
        {/* Add grid buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => handleAddGrid('grid')}
            className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs bg-neutral-100 hover:bg-neutral-200 rounded transition-colors"
            title="Добавить сетку"
          >
            <Grid size={14} />
            <span>Сетка</span>
          </button>
          <button
            onClick={() => handleAddGrid('columns')}
            className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs bg-neutral-100 hover:bg-neutral-200 rounded transition-colors"
            title="Добавить колонки"
          >
            <Columns size={14} />
            <span>Колонки</span>
          </button>
          <button
            onClick={() => handleAddGrid('rows')}
            className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 text-xs bg-neutral-100 hover:bg-neutral-200 rounded transition-colors"
            title="Добавить строки"
          >
            <Rows size={14} />
            <span>Строки</span>
          </button>
        </div>

        {/* Existing grids */}
        {grids.length > 0 && (
          <div className="space-y-2">
            {grids.map((grid) => (
              <LayoutGridItem
                key={grid.id}
                grid={grid}
                onUpdate={(updates) => updateLayoutGrid(element.id, grid.id, updates)}
                onRemove={() => removeLayoutGrid(element.id, grid.id)}
                onToggleVisibility={() => toggleLayoutGridVisibility(element.id, grid.id)}
              />
            ))}
          </div>
        )}

        {grids.length === 0 && (
          <p className="text-xs text-neutral-400 text-center py-2">
            Нет сеток. Добавьте сетку, колонки или строки.
          </p>
        )}
      </div>
    </Section>
  )
}

interface LayoutGridItemProps {
  grid: LayoutGridType_
  onUpdate: (updates: Partial<LayoutGridType_>) => void
  onRemove: () => void
  onToggleVisibility: () => void
}

function LayoutGridItem({ grid, onUpdate, onRemove, onToggleVisibility }: LayoutGridItemProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const getGridIcon = () => {
    switch (grid.type) {
      case 'grid':
        return <Grid size={12} />
      case 'columns':
        return <Columns size={12} />
      case 'rows':
        return <Rows size={12} />
    }
  }

  const getGridLabel = () => {
    switch (grid.type) {
      case 'grid':
        return `Сетка ${(grid as UniformGrid).size}px`
      case 'columns':
        return `${(grid as ColumnGrid).count} колонок`
      case 'rows':
        return `${(grid as RowGrid).count} строк`
    }
  }

  return (
    <div className="border border-neutral-200 rounded overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-2 py-1.5 bg-neutral-50">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 text-xs font-medium"
        >
          {getGridIcon()}
          <span>{getGridLabel()}</span>
        </button>
        <div className="flex items-center gap-1">
          <button
            onClick={onToggleVisibility}
            className={cn(
              'p-1 rounded hover:bg-neutral-200 transition-colors',
              !grid.visible && 'text-neutral-400'
            )}
            title={grid.visible ? 'Скрыть' : 'Показать'}
          >
            {grid.visible ? <Eye size={12} /> : <EyeOff size={12} />}
          </button>
          <button
            onClick={onRemove}
            className="p-1 rounded hover:bg-red-100 text-red-500 transition-colors"
            title="Удалить"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {/* Expanded settings */}
      {isExpanded && (
        <div className="p-2 space-y-2 text-xs">
          {/* Color */}
          <div className="flex items-center justify-between">
            <span className="text-neutral-500">Цвет</span>
            <input
              type="color"
              value={grid.color}
              onChange={(e) => onUpdate({ color: e.target.value })}
              className="w-6 h-6 rounded cursor-pointer"
            />
          </div>

          {/* Opacity */}
          <div className="flex items-center justify-between">
            <span className="text-neutral-500">Прозрачность</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={grid.opacity}
              onChange={(e) => onUpdate({ opacity: parseFloat(e.target.value) })}
              className="w-20"
            />
          </div>

          {/* Grid-specific settings */}
          {grid.type === 'grid' && (
            <UniformGridSettings grid={grid as UniformGrid} onUpdate={onUpdate} />
          )}
          {grid.type === 'columns' && (
            <ColumnGridSettings grid={grid as ColumnGrid} onUpdate={onUpdate} />
          )}
          {grid.type === 'rows' && (
            <RowGridSettings grid={grid as RowGrid} onUpdate={onUpdate} />
          )}
        </div>
      )}
    </div>
  )
}

function UniformGridSettings({ grid, onUpdate }: { grid: UniformGrid; onUpdate: (updates: Partial<UniformGrid>) => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-neutral-500">Размер</span>
      <input
        type="number"
        min="1"
        value={grid.size}
        onChange={(e) => onUpdate({ size: parseInt(e.target.value) || 10 })}
        className="w-16 px-2 py-1 border border-neutral-200 rounded text-right"
      />
    </div>
  )
}

function ColumnGridSettings({ grid, onUpdate }: { grid: ColumnGrid; onUpdate: (updates: Partial<ColumnGrid>) => void }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-neutral-500">Кол-во</span>
        <input
          type="number"
          min="1"
          max="24"
          value={grid.count}
          onChange={(e) => onUpdate({ count: parseInt(e.target.value) || 12 })}
          className="w-16 px-2 py-1 border border-neutral-200 rounded text-right"
        />
      </div>
      <div className="flex items-center justify-between">
        <span className="text-neutral-500">Gutter</span>
        <input
          type="number"
          min="0"
          value={grid.gutter}
          onChange={(e) => onUpdate({ gutter: parseInt(e.target.value) || 0 })}
          className="w-16 px-2 py-1 border border-neutral-200 rounded text-right"
        />
      </div>
      <div className="flex items-center justify-between">
        <span className="text-neutral-500">Margin</span>
        <input
          type="number"
          min="0"
          value={grid.margin}
          onChange={(e) => onUpdate({ margin: parseInt(e.target.value) || 0 })}
          className="w-16 px-2 py-1 border border-neutral-200 rounded text-right"
        />
      </div>
    </div>
  )
}

function RowGridSettings({ grid, onUpdate }: { grid: RowGrid; onUpdate: (updates: Partial<RowGrid>) => void }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-neutral-500">Кол-во</span>
        <input
          type="number"
          min="1"
          max="24"
          value={grid.count}
          onChange={(e) => onUpdate({ count: parseInt(e.target.value) || 6 })}
          className="w-16 px-2 py-1 border border-neutral-200 rounded text-right"
        />
      </div>
      <div className="flex items-center justify-between">
        <span className="text-neutral-500">Gutter</span>
        <input
          type="number"
          min="0"
          value={grid.gutter}
          onChange={(e) => onUpdate({ gutter: parseInt(e.target.value) || 0 })}
          className="w-16 px-2 py-1 border border-neutral-200 rounded text-right"
        />
      </div>
      <div className="flex items-center justify-between">
        <span className="text-neutral-500">Margin</span>
        <input
          type="number"
          min="0"
          value={grid.margin}
          onChange={(e) => onUpdate({ margin: parseInt(e.target.value) || 0 })}
          className="w-16 px-2 py-1 border border-neutral-200 rounded text-right"
        />
      </div>
    </div>
  )
}

function ComponentSetControls({ element }: ComponentSetControlsProps) {
  const addVariantToSet = useEditorStore((s) => s.addVariantToSet)
  const getComponentSetVariants = useEditorStore((s) => s.getComponentSetVariants)
  const addVariantProperty = useEditorStore((s) => s.addVariantProperty)
  const updateVariantProperty = useEditorStore((s) => s.updateVariantProperty)
  const removeVariantProperty = useEditorStore((s) => s.removeVariantProperty)

  const variants = getComponentSetVariants(element.id)

  const handleAddVariant = () => {
    addVariantToSet(element.id)
  }

  const handleAddProperty = () => {
    const name = `Property ${element.variantProperties.length + 1}`
    addVariantProperty(element.id, {
      type: 'variant',
      name,
      values: ['Value 1', 'Value 2'],
      defaultValue: 'Value 1',
    })
  }

  return (
    <Section title="Component Set">
      <div className="space-y-3">
        {/* Component Set Info */}
        <div className="flex items-center gap-2 text-sm text-purple-600">
          <Grid size={14} />
          <span className="font-medium">{element.name}</span>
        </div>

        {/* Variant count */}
        <div className="text-xs text-neutral-500">
          {variants.length} вариантов
        </div>

        {/* Variant Properties */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-500">Свойства вариантов</span>
            <button
              onClick={handleAddProperty}
              className="text-xs text-purple-600 hover:text-purple-700"
            >
              <Plus size={12} />
            </button>
          </div>
          {element.variantProperties.map((prop) => (
            <div key={prop.name} className="flex items-center gap-2">
              <input
                type="text"
                value={prop.name}
                onChange={(e) =>
                  updateVariantProperty(element.id, prop.name, { name: e.target.value })
                }
                className="flex-1 px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-purple-500 focus:outline-none"
              />
              <span className="text-xs text-neutral-400">
                {prop.values.length} зн.
              </span>
              {element.variantProperties.length > 1 && (
                <button
                  onClick={() => removeVariantProperty(element.id, prop.name)}
                  className="text-neutral-400 hover:text-red-500"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Variant Values Editor */}
        {element.variantProperties.length > 0 && (
          <div className="space-y-2">
            <span className="text-xs font-medium text-neutral-500">Значения: {element.variantProperties[0].name}</span>
            <div className="flex flex-wrap gap-1">
              {element.variantProperties[0].values.map((value) => (
                <span
                  key={value}
                  className="px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded"
                >
                  {value}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Add Variant Button */}
        <button
          onClick={handleAddVariant}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded bg-purple-50 hover:bg-purple-100 text-purple-600 hover:text-purple-700 transition-colors text-sm"
          title="Добавить новый вариант"
        >
          <Plus size={14} />
          Добавить вариант
        </button>

        {/* Grid Settings */}
        <div className="space-y-2 pt-2 border-t border-neutral-100">
          <span className="text-xs font-medium text-neutral-500">Сетка вариантов</span>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-neutral-400">Колонки</label>
              <input
                type="number"
                min="1"
                max="10"
                value={element.variantGrid.columns}
                readOnly
                className="w-full px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-purple-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-neutral-400">Отступ</label>
              <input
                type="number"
                min="0"
                max="100"
                value={element.variantGrid.spacing}
                readOnly
                className="w-full px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-purple-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    </Section>
  )
}

// Corner Radius Controls Component
interface CornerRadiusControlsProps {
  element: { id: string; cornerRadius: CornerRadius }
  updateElement: (id: string, updates: any) => void
}

function CornerRadiusControls({ element, updateElement }: CornerRadiusControlsProps) {
  const [independentCorners, setIndependentCorners] = useState(false)

  // Check if corners are uniform
  const isUniform =
    element.cornerRadius.topLeft === element.cornerRadius.topRight &&
    element.cornerRadius.topLeft === element.cornerRadius.bottomRight &&
    element.cornerRadius.topLeft === element.cornerRadius.bottomLeft

  // Get uniform value (use topLeft if uniform, otherwise 0)
  const uniformValue = isUniform ? element.cornerRadius.topLeft : 0

  const handleUniformChange = (value: number) => {
    updateElement(element.id, {
      cornerRadius: {
        topLeft: value,
        topRight: value,
        bottomRight: value,
        bottomLeft: value,
      },
    })
  }

  const handleIndependentChange = (corner: keyof CornerRadius, value: number) => {
    updateElement(element.id, {
      cornerRadius: {
        ...element.cornerRadius,
        [corner]: value,
      },
    })
  }

  return (
    <div className="space-y-3">
      {/* Toggle between uniform and independent */}
      <div className="flex items-center justify-between">
        <label className="text-xs text-neutral-500">
          {independentCorners ? 'Независимые углы' : 'Общий радиус'}
        </label>
        <button
          onClick={() => setIndependentCorners(!independentCorners)}
          className="text-xs text-blue-500 hover:text-blue-600"
        >
          {independentCorners ? 'Общий' : 'Независимые'}
        </button>
      </div>

      {independentCorners ? (
        /* Independent corners */
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs text-neutral-400 block mb-1">Верх-лево</label>
            <input
              type="number"
              min="0"
              max="500"
              value={element.cornerRadius.topLeft}
              onChange={(e) => handleIndependentChange('topLeft', parseFloat(e.target.value) || 0)}
              className="w-full px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-neutral-400 block mb-1">Верх-право</label>
            <input
              type="number"
              min="0"
              max="500"
              value={element.cornerRadius.topRight}
              onChange={(e) => handleIndependentChange('topRight', parseFloat(e.target.value) || 0)}
              className="w-full px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-neutral-400 block mb-1">Низ-лево</label>
            <input
              type="number"
              min="0"
              max="500"
              value={element.cornerRadius.bottomLeft}
              onChange={(e) => handleIndependentChange('bottomLeft', parseFloat(e.target.value) || 0)}
              className="w-full px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-neutral-400 block mb-1">Низ-право</label>
            <input
              type="number"
              min="0"
              max="500"
              value={element.cornerRadius.bottomRight}
              onChange={(e) => handleIndependentChange('bottomRight', parseFloat(e.target.value) || 0)}
              className="w-full px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      ) : (
        /* Uniform radius */
        <div>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="0"
              max="100"
              value={uniformValue}
              onChange={(e) => handleUniformChange(parseFloat(e.target.value))}
              className="flex-1"
            />
            <input
              type="number"
              min="0"
              max="500"
              value={uniformValue}
              onChange={(e) => handleUniformChange(parseFloat(e.target.value) || 0)}
              className="w-16 px-2 py-1 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  )
}
