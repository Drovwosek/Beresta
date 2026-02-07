import { useState } from 'react'
import { Link2, Link2Off } from 'lucide-react'
import { useEditorStore } from '@/stores'

interface VariableBindButtonProps {
  elementId: string
  property: string
  filterType?: 'color' | 'number' | 'string'
}

export function VariableBindButton({ elementId, property, filterType }: VariableBindButtonProps) {
  const variables = useEditorStore((s) => s.variables)
  const variableBindings = useEditorStore((s) => s.variableBindings)
  const bindVariable = useEditorStore((s) => s.bindVariable)
  const unbindVariable = useEditorStore((s) => s.unbindVariable)
  const [isOpen, setIsOpen] = useState(false)

  const bindings = variableBindings[elementId] || []
  const currentBinding = bindings.find((b) => b.property === property)
  const boundVariable = currentBinding ? variables[currentBinding.variableId] : null

  const filteredVariables = Object.values(variables).filter(
    (v) => !filterType || v.type === filterType
  )

  if (filteredVariables.length === 0 && !boundVariable) return null

  return (
    <div className="relative inline-flex">
      {boundVariable ? (
        <button
          onClick={() => {
            unbindVariable(elementId, property)
          }}
          className="p-0.5 text-blue-500 hover:text-blue-700 transition-colors"
          title={`Привязано: ${boundVariable.name} (нажмите для отвязки)`}
        >
          <Link2 className="w-3.5 h-3.5" />
        </button>
      ) : (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-0.5 text-neutral-400 hover:text-neutral-600 transition-colors"
          title="Привязать переменную"
        >
          <Link2Off className="w-3.5 h-3.5" />
        </button>
      )}

      {isOpen && (
        <div className="absolute right-0 top-full mt-1 bg-white border border-neutral-200 rounded shadow-lg z-30 w-44">
          <div className="px-2 py-1.5 text-[10px] text-neutral-400 uppercase tracking-wider border-b border-neutral-100">
            Привязать переменную
          </div>
          {filteredVariables.length === 0 ? (
            <div className="px-3 py-2 text-xs text-neutral-400">
              Нет переменных
            </div>
          ) : (
            filteredVariables.map((v) => (
              <button
                key={v.id}
                onClick={() => {
                  bindVariable(elementId, v.id, property)
                  setIsOpen(false)
                }}
                className="w-full px-3 py-1.5 text-xs text-left text-neutral-700 hover:bg-neutral-100 flex items-center gap-2"
              >
                {v.type === 'color' && (
                  <div
                    className="w-3 h-3 rounded-sm border border-neutral-200"
                    style={{ backgroundColor: v.value as string }}
                  />
                )}
                {v.type === 'number' && (
                  <span className="w-3 h-3 text-[10px] font-bold text-neutral-500 flex items-center justify-center">#</span>
                )}
                {v.type === 'string' && (
                  <span className="w-3 h-3 text-[10px] font-bold text-neutral-500 flex items-center justify-center">T</span>
                )}
                <span className="truncate">{v.name}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
