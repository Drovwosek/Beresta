import { useEditorStore } from '@/stores'
import { Check, Cloud, CloudOff } from 'lucide-react'
import { cn } from '@/lib/utils'

export function AutosaveIndicator() {
  const isSaving = useEditorStore((s) => s.isSaving)
  const lastSavedAt = useEditorStore((s) => s.lastSavedAt)
  const autoSaveEnabled = useEditorStore((s) => s.autoSaveEnabled)
  const toggleAutoSave = useEditorStore((s) => s.toggleAutoSave)

  const getTimeAgo = (timestamp: number | null) => {
    if (!timestamp) return 'Никогда'

    const seconds = Math.floor((Date.now() - timestamp) / 1000)

    if (seconds < 5) return 'Только что'
    if (seconds < 60) return `${seconds} сек. назад`

    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes} мин. назад`

    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours} ч. назад`

    const days = Math.floor(hours / 24)
    return `${days} дн. назад`
  }

  return (
    <button
      onClick={toggleAutoSave}
      className={cn(
        'flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
        autoSaveEnabled
          ? 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700'
          : 'bg-neutral-50 hover:bg-neutral-100 text-neutral-400'
      )}
      title={autoSaveEnabled ? 'Автосохранение включено' : 'Автосохранение выключено'}
    >
      {!autoSaveEnabled ? (
        <>
          <CloudOff size={14} className="text-neutral-400" />
          <span>Автосохранение выкл.</span>
        </>
      ) : isSaving ? (
        <>
          <Cloud size={14} className="animate-pulse text-blue-500" />
          <span>Сохранение...</span>
        </>
      ) : (
        <>
          <Check size={14} className="text-green-600" />
          <span>Сохранено {getTimeAgo(lastSavedAt)}</span>
        </>
      )}
    </button>
  )
}
