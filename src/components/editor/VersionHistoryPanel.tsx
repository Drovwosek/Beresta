import { useState } from 'react'
import { useEditorStore } from '@/stores'
import { History, X, RotateCcw, Trash2, Edit2, Save, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { EditorVersion } from '@/stores/slices/types'

interface VersionHistoryPanelProps {
  isOpen: boolean
  onClose: () => void
}

export function VersionHistoryPanel({ isOpen, onClose }: VersionHistoryPanelProps) {
  const versions = useEditorStore((s) => s.versions)
  const currentVersionId = useEditorStore((s) => s.currentVersionId)
  const restoreVersion = useEditorStore((s) => s.restoreVersion)
  const deleteVersion = useEditorStore((s) => s.deleteVersion)
  const createVersion = useEditorStore((s) => s.createVersion)
  const renameVersion = useEditorStore((s) => s.renameVersion)
  const updateVersionDescription = useEditorStore((s) => s.updateVersionDescription)

  const [editingVersionId, setEditingVersionId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editDescription, setEditDescription] = useState('')

  if (!isOpen) return null

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 1) return 'Только что'
    if (minutes < 60) return `${minutes} мин. назад`
    if (hours < 24) return `${hours} ч. назад`
    if (days < 7) return `${days} дн. назад`
    return date.toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const handleStartEdit = (version: EditorVersion) => {
    setEditingVersionId(version.id)
    setEditName(version.name || '')
    setEditDescription(version.description || '')
  }

  const handleSaveEdit = () => {
    if (!editingVersionId) return

    if (editName.trim()) {
      renameVersion(editingVersionId, editName.trim())
    }

    if (editDescription.trim()) {
      updateVersionDescription(editingVersionId, editDescription.trim())
    }

    setEditingVersionId(null)
    setEditName('')
    setEditDescription('')
  }

  const handleCreateNamedVersion = () => {
    const name = window.prompt('Название версии (например, v1.0, Final):')
    if (!name || !name.trim()) return

    const description = window.prompt('Описание версии (необязательно):')

    createVersion(name.trim(), description?.trim())
  }

  return (
    <div className="w-80 bg-white border-l border-neutral-200 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200">
        <div className="flex items-center gap-2">
          <History size={18} className="text-neutral-600" />
          <h2 className="font-medium text-sm">История версий</h2>
          <span className="text-xs text-neutral-500 bg-neutral-100 px-2 py-0.5 rounded-full">
            {versions.length}
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded hover:bg-neutral-100 text-neutral-600"
        >
          <X size={16} />
        </button>
      </div>

      {/* Create Named Version Button */}
      <div className="px-4 py-2 border-b border-neutral-200">
        <button
          onClick={handleCreateNamedVersion}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded text-sm bg-blue-500 text-white hover:bg-blue-600 transition-colors"
        >
          <Save size={16} />
          Создать именованную версию
        </button>
      </div>

      {/* Versions List */}
      <div className="flex-1 overflow-y-auto">
        {versions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-neutral-400 text-sm">
            <History size={32} className="mb-2" />
            <p>Нет сохранённых версий</p>
            <p className="text-xs">Версии создаются автоматически</p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {versions.map((version, index) => (
              <div
                key={version.id}
                className={cn(
                  'p-3 transition-colors',
                  currentVersionId === version.id
                    ? 'bg-blue-50 border-l-2 border-blue-500'
                    : 'hover:bg-neutral-50'
                )}
              >
                <div className="flex items-start gap-2">
                  {/* Version indicator */}
                  <div
                    className={cn(
                      'w-6 h-6 rounded-full flex items-center justify-center text-xs text-white font-medium flex-shrink-0 mt-0.5',
                      !version.isAutoSave ? 'bg-amber-500' : 'bg-neutral-400'
                    )}
                  >
                    {!version.isAutoSave ? <Star size={12} /> : index + 1}
                  </div>

                  <div className="flex-1 min-w-0">
                    {editingVersionId === version.id ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="Название версии"
                          className="w-full px-2 py-1 text-sm border border-neutral-200 rounded focus:outline-none focus:border-blue-500"
                        />
                        <textarea
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          placeholder="Описание"
                          className="w-full px-2 py-1 text-sm border border-neutral-200 rounded resize-none focus:outline-none focus:border-blue-500"
                          rows={2}
                        />
                        <div className="flex gap-1">
                          <button
                            onClick={handleSaveEdit}
                            className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
                          >
                            Сохранить
                          </button>
                          <button
                            onClick={() => setEditingVersionId(null)}
                            className="px-2 py-1 text-xs bg-neutral-100 text-neutral-600 rounded hover:bg-neutral-200"
                          >
                            Отмена
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-neutral-900">
                            {version.name || (version.isAutoSave ? 'Автосохранение' : 'Без названия')}
                          </span>
                          {currentVersionId === version.id && (
                            <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">
                              Текущая
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-neutral-500 mb-1">
                          {formatTimestamp(version.timestamp)}
                        </p>

                        {version.description && (
                          <p className="text-xs text-neutral-600 mb-2 break-words">
                            {version.description}
                          </p>
                        )}

                        {/* Actions */}
                        <div className="flex items-center gap-1 mt-2">
                          {currentVersionId !== version.id && (
                            <button
                              onClick={() => restoreVersion(version.id)}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                              title="Восстановить эту версию"
                            >
                              <RotateCcw size={14} />
                            </button>
                          )}
                          <button
                            onClick={() => handleStartEdit(version)}
                            className="p-1 text-neutral-400 hover:bg-neutral-100 rounded"
                            title="Редактировать"
                          >
                            <Edit2 size={14} />
                          </button>
                          {version.isAutoSave && (
                            <button
                              onClick={() => deleteVersion(version.id)}
                              className="p-1 text-red-400 hover:bg-red-50 rounded"
                              title="Удалить"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info footer */}
      <div className="px-4 py-2 border-t border-neutral-200 bg-neutral-50">
        <p className="text-xs text-neutral-500">
          Автосохранение каждые 30 секунд. Хранится до 20 последних версий.
        </p>
      </div>
    </div>
  )
}
