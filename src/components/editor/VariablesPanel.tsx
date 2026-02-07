import { useState } from 'react'
import { Plus, Trash2, Download, Upload, Copy, X } from 'lucide-react'
import { useEditorStore } from '@/stores'
import type { VariableType } from '@/features/variables/types'
import { cn } from '@/lib/utils'

export function VariablesPanel() {
  const variables = useEditorStore((s) => s.variables)
  const addVariable = useEditorStore((s) => s.addVariable)
  const updateVariable = useEditorStore((s) => s.updateVariable)
  const deleteVariable = useEditorStore((s) => s.deleteVariable)
  const exportVariablesJSON = useEditorStore((s) => s.exportVariablesJSON)
  const exportVariablesCSS = useEditorStore((s) => s.exportVariablesCSS)
  const importVariables = useEditorStore((s) => s.importVariables)

  const [showAddMenu, setShowAddMenu] = useState(false)
  const [showExportMenu, setShowExportMenu] = useState(false)
  const [showImportDialog, setShowImportDialog] = useState(false)
  const [importText, setImportText] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)

  const variablesList = Object.values(variables)

  const handleAdd = (type: VariableType) => {
    const defaults: Record<VariableType, { name: string; value: string | number }> = {
      color: { name: 'Новый цвет', value: '#3B82F6' },
      number: { name: 'Новое число', value: 16 },
      string: { name: 'Новая строка', value: 'text' },
    }
    addVariable({ type, name: defaults[type].name, value: defaults[type].value } as any)
    setShowAddMenu(false)
  }

  const handleExportJSON = () => {
    const json = exportVariablesJSON()
    navigator.clipboard.writeText(json)
    setShowExportMenu(false)
  }

  const handleExportCSS = () => {
    const css = exportVariablesCSS()
    navigator.clipboard.writeText(css)
    setShowExportMenu(false)
  }

  const handleImport = () => {
    if (importText.trim()) {
      importVariables(importText.trim())
      setImportText('')
      setShowImportDialog(false)
    }
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-neutral-200">
        <span className="text-xs font-medium text-neutral-700">
          Переменные ({variablesList.length})
        </span>
        <div className="flex items-center gap-1">
          {/* Export */}
          <div className="relative">
            <button
              onClick={() => { setShowExportMenu(!showExportMenu); setShowAddMenu(false) }}
              className="p-1 text-neutral-500 hover:text-neutral-700 rounded hover:bg-neutral-100"
              title="Экспорт"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
            {showExportMenu && (
              <div className="absolute right-0 top-full mt-1 bg-white border border-neutral-200 rounded shadow-lg z-20 w-40">
                <button
                  onClick={handleExportJSON}
                  className="w-full px-3 py-2 text-xs text-left text-neutral-700 hover:bg-neutral-100"
                >
                  Копировать JSON
                </button>
                <button
                  onClick={handleExportCSS}
                  className="w-full px-3 py-2 text-xs text-left text-neutral-700 hover:bg-neutral-100"
                >
                  Копировать CSS
                </button>
              </div>
            )}
          </div>

          {/* Import */}
          <button
            onClick={() => { setShowImportDialog(true); setShowExportMenu(false); setShowAddMenu(false) }}
            className="p-1 text-neutral-500 hover:text-neutral-700 rounded hover:bg-neutral-100"
            title="Импорт"
          >
            <Upload className="w-3.5 h-3.5" />
          </button>

          {/* Add */}
          <div className="relative">
            <button
              onClick={() => { setShowAddMenu(!showAddMenu); setShowExportMenu(false) }}
              className="p-1 text-neutral-500 hover:text-neutral-700 rounded hover:bg-neutral-100"
              title="Добавить переменную"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            {showAddMenu && (
              <div className="absolute right-0 top-full mt-1 bg-white border border-neutral-200 rounded shadow-lg z-20 w-40">
                <button
                  onClick={() => handleAdd('color')}
                  className="w-full px-3 py-2 text-xs text-left text-neutral-700 hover:bg-neutral-100 flex items-center gap-2"
                >
                  <div className="w-3 h-3 rounded-sm bg-blue-500" />
                  Цвет
                </button>
                <button
                  onClick={() => handleAdd('number')}
                  className="w-full px-3 py-2 text-xs text-left text-neutral-700 hover:bg-neutral-100 flex items-center gap-2"
                >
                  <span className="w-3 h-3 text-[10px] font-bold text-center leading-3">#</span>
                  Число
                </button>
                <button
                  onClick={() => handleAdd('string')}
                  className="w-full px-3 py-2 text-xs text-left text-neutral-700 hover:bg-neutral-100 flex items-center gap-2"
                >
                  <span className="w-3 h-3 text-[10px] font-bold text-center leading-3">T</span>
                  Строка
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Variables list */}
      <div className="flex-1 overflow-y-auto">
        {variablesList.length === 0 ? (
          <div className="p-4 text-center text-xs text-neutral-400">
            Нет переменных. Нажмите + чтобы создать.
          </div>
        ) : (
          <div className="py-1">
            {variablesList.map((variable) => (
              <VariableItem
                key={variable.id}
                variable={variable}
                isEditing={editingId === variable.id}
                onStartEdit={() => setEditingId(variable.id)}
                onStopEdit={() => setEditingId(null)}
                onUpdate={(updates) => updateVariable(variable.id, updates)}
                onDelete={() => deleteVariable(variable.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Import Dialog */}
      {showImportDialog && (
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-4 w-64 mx-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium">Импорт переменных</span>
              <button
                onClick={() => { setShowImportDialog(false); setImportText('') }}
                className="p-1 text-neutral-400 hover:text-neutral-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Вставьте JSON..."
              className="w-full h-32 px-2 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded resize-none focus:border-blue-500 focus:outline-none font-mono"
            />
            <button
              onClick={handleImport}
              disabled={!importText.trim()}
              className={cn(
                'w-full mt-2 px-3 py-1.5 text-xs rounded transition-colors',
                importText.trim()
                  ? 'bg-blue-500 text-white hover:bg-blue-600'
                  : 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
              )}
            >
              Импортировать
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

interface VariableItemProps {
  variable: { id: string; name: string; type: VariableType; value: any; unit?: string }
  isEditing: boolean
  onStartEdit: () => void
  onStopEdit: () => void
  onUpdate: (updates: any) => void
  onDelete: () => void
}

function VariableItem({ variable, isEditing, onStartEdit, onStopEdit, onUpdate, onDelete }: VariableItemProps) {
  const [editName, setEditName] = useState(variable.name)

  const handleSaveName = () => {
    if (editName.trim() && editName !== variable.name) {
      onUpdate({ name: editName.trim() })
    }
    onStopEdit()
  }

  return (
    <div className="group px-3 py-2 hover:bg-neutral-50 border-b border-neutral-100">
      <div className="flex items-center gap-2">
        {/* Type indicator */}
        {variable.type === 'color' && (
          <div
            className="w-4 h-4 rounded-sm border border-neutral-200 shrink-0"
            style={{ backgroundColor: variable.value }}
          />
        )}
        {variable.type === 'number' && (
          <span className="w-4 h-4 text-[10px] font-bold text-neutral-500 flex items-center justify-center shrink-0">#</span>
        )}
        {variable.type === 'string' && (
          <span className="w-4 h-4 text-[10px] font-bold text-neutral-500 flex items-center justify-center shrink-0">T</span>
        )}

        {/* Name */}
        {isEditing ? (
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onBlur={handleSaveName}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSaveName()
              if (e.key === 'Escape') onStopEdit()
            }}
            autoFocus
            className="flex-1 text-xs px-1 py-0.5 border border-blue-500 rounded focus:outline-none"
          />
        ) : (
          <span
            className="flex-1 text-xs text-neutral-700 truncate cursor-pointer"
            onDoubleClick={() => {
              setEditName(variable.name)
              onStartEdit()
            }}
          >
            {variable.name}
          </span>
        )}

        {/* Copy value */}
        <button
          onClick={() => navigator.clipboard.writeText(String(variable.value))}
          className="p-0.5 text-neutral-400 hover:text-neutral-600 opacity-0 group-hover:opacity-100 transition-opacity"
          title="Копировать значение"
        >
          <Copy className="w-3 h-3" />
        </button>

        {/* Delete */}
        <button
          onClick={onDelete}
          className="p-0.5 text-neutral-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
          title="Удалить"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>

      {/* Value editor */}
      <div className="mt-1.5 ml-6">
        {variable.type === 'color' && (
          <div className="flex gap-1.5">
            <input
              type="color"
              value={variable.value}
              onChange={(e) => onUpdate({ value: e.target.value })}
              className="w-6 h-6 rounded border border-neutral-200 cursor-pointer"
            />
            <input
              type="text"
              value={variable.value.toUpperCase()}
              onChange={(e) => onUpdate({ value: e.target.value })}
              className="flex-1 px-1.5 py-0.5 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none font-mono"
            />
          </div>
        )}
        {variable.type === 'number' && (
          <div className="flex gap-1.5">
            <input
              type="number"
              value={variable.value}
              onChange={(e) => onUpdate({ value: parseFloat(e.target.value) || 0 })}
              className="flex-1 px-1.5 py-0.5 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none font-mono"
            />
            <select
              value={variable.unit || 'px'}
              onChange={(e) => onUpdate({ unit: e.target.value })}
              className="px-1 py-0.5 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
            >
              <option value="px">px</option>
              <option value="rem">rem</option>
              <option value="%">%</option>
            </select>
          </div>
        )}
        {variable.type === 'string' && (
          <input
            type="text"
            value={variable.value}
            onChange={(e) => onUpdate({ value: e.target.value })}
            className="w-full px-1.5 py-0.5 text-xs bg-neutral-50 border border-neutral-200 rounded focus:border-blue-500 focus:outline-none"
          />
        )}
      </div>
    </div>
  )
}
