import { useState } from 'react'
import { Download, ChevronDown, Plus, Trash2, X } from 'lucide-react'
import { useExport } from '@/lib/useExport'
import { useStageRef } from '@/contexts/StageContext'
import { cn } from '@/lib/utils'

type ExportFormat = 'png' | 'jpg' | 'svg'

interface ExportConfig {
  scale: number
  format: ExportFormat
  suffix: string
}

const PRESETS: Record<string, ExportConfig[]> = {
  web: [
    { scale: 1, format: 'png', suffix: '' },
    { scale: 2, format: 'png', suffix: '@2x' },
  ],
  ios: [
    { scale: 1, format: 'png', suffix: '' },
    { scale: 2, format: 'png', suffix: '@2x' },
    { scale: 3, format: 'png', suffix: '@3x' },
  ],
  android: [
    { scale: 0.75, format: 'png', suffix: '-ldpi' },
    { scale: 1, format: 'png', suffix: '-mdpi' },
    { scale: 1.5, format: 'png', suffix: '-hdpi' },
    { scale: 2, format: 'png', suffix: '-xhdpi' },
    { scale: 3, format: 'png', suffix: '-xxhdpi' },
    { scale: 4, format: 'png', suffix: '-xxxhdpi' },
  ],
}

const SCALE_OPTIONS = [0.5, 0.75, 1, 1.5, 2, 3, 4]

export function ExportMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [configs, setConfigs] = useState<ExportConfig[]>([
    { scale: 1, format: 'png', suffix: '' },
  ])
  const [exportSelection, setExportSelection] = useState(false)

  const stageRef = useStageRef()
  const { exportToPNG, exportToJPG, exportToSVG } = useExport(stageRef)

  const handleExport = (config: ExportConfig) => {
    const { scale, format } = config
    switch (format) {
      case 'png':
        exportToPNG(exportSelection, scale, config.suffix)
        break
      case 'jpg':
        exportToJPG(exportSelection, scale, config.suffix)
        break
      case 'svg':
        exportToSVG(exportSelection)
        break
    }
  }

  const handleExportAll = () => {
    for (const config of configs) {
      handleExport(config)
    }
    setIsOpen(false)
  }

  const handlePreset = (presetName: string) => {
    setConfigs([...PRESETS[presetName]])
    setShowAdvanced(true)
  }

  const addConfig = () => {
    setConfigs([...configs, { scale: 2, format: 'png', suffix: '@2x' }])
  }

  const removeConfig = (index: number) => {
    if (configs.length <= 1) return
    setConfigs(configs.filter((_, i) => i !== index))
  }

  const updateConfig = (index: number, updates: Partial<ExportConfig>) => {
    setConfigs(configs.map((c, i) => (i === index ? { ...c, ...updates } : c)))
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 px-3 py-1.5 bg-neutral-100 text-neutral-700 rounded hover:bg-neutral-200 transition-colors text-sm"
        title="Экспорт"
      >
        <Download className="w-4 h-4" />
        <span>Экспорт</span>
        <ChevronDown className="w-3 h-3" />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />

          <div className="absolute bottom-full left-0 mb-2 w-64 bg-white border border-neutral-200 rounded-lg shadow-lg z-20">
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-2 border-b border-neutral-100">
              <span className="text-xs font-medium text-neutral-700">Экспорт</span>
              <button onClick={() => setIsOpen(false)} className="p-0.5 text-neutral-400 hover:text-neutral-600">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Selection toggle */}
            <div className="px-3 py-2 border-b border-neutral-100">
              <div className="flex gap-1">
                <button
                  onClick={() => setExportSelection(false)}
                  className={cn(
                    'flex-1 px-2 py-1 text-xs rounded transition-colors',
                    !exportSelection ? 'bg-blue-100 text-blue-700' : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                  )}
                >
                  Canvas
                </button>
                <button
                  onClick={() => setExportSelection(true)}
                  className={cn(
                    'flex-1 px-2 py-1 text-xs rounded transition-colors',
                    exportSelection ? 'bg-blue-100 text-blue-700' : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                  )}
                >
                  Selection
                </button>
              </div>
            </div>

            {/* Quick export */}
            {!showAdvanced && (
              <div className="p-1">
                <button
                  onClick={() => { handleExport({ scale: 1, format: 'png', suffix: '' }); setIsOpen(false) }}
                  className="w-full px-3 py-1.5 text-left text-xs text-neutral-700 hover:bg-neutral-100 rounded"
                >
                  PNG @1x
                </button>
                <button
                  onClick={() => { handleExport({ scale: 2, format: 'png', suffix: '@2x' }); setIsOpen(false) }}
                  className="w-full px-3 py-1.5 text-left text-xs text-neutral-700 hover:bg-neutral-100 rounded"
                >
                  PNG @2x
                </button>
                <button
                  onClick={() => { handleExport({ scale: 1, format: 'jpg', suffix: '' }); setIsOpen(false) }}
                  className="w-full px-3 py-1.5 text-left text-xs text-neutral-700 hover:bg-neutral-100 rounded"
                >
                  JPG @1x
                </button>
                <button
                  onClick={() => { handleExport({ scale: 1, format: 'svg', suffix: '' }); setIsOpen(false) }}
                  className="w-full px-3 py-1.5 text-left text-xs text-neutral-700 hover:bg-neutral-100 rounded"
                >
                  SVG
                </button>

                <div className="my-1 border-t border-neutral-100" />

                <button
                  onClick={() => setShowAdvanced(true)}
                  className="w-full px-3 py-1.5 text-left text-xs text-blue-600 hover:bg-blue-50 rounded"
                >
                  Расширенный экспорт...
                </button>
              </div>
            )}

            {/* Advanced export */}
            {showAdvanced && (
              <div className="p-2 space-y-2">
                {/* Presets */}
                <div className="flex gap-1">
                  <button
                    onClick={() => handlePreset('web')}
                    className="flex-1 px-2 py-1 text-[10px] bg-neutral-50 text-neutral-600 rounded hover:bg-neutral-100"
                  >
                    Web
                  </button>
                  <button
                    onClick={() => handlePreset('ios')}
                    className="flex-1 px-2 py-1 text-[10px] bg-neutral-50 text-neutral-600 rounded hover:bg-neutral-100"
                  >
                    iOS
                  </button>
                  <button
                    onClick={() => handlePreset('android')}
                    className="flex-1 px-2 py-1 text-[10px] bg-neutral-50 text-neutral-600 rounded hover:bg-neutral-100"
                  >
                    Android
                  </button>
                </div>

                {/* Config list */}
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {configs.map((config, index) => (
                    <div key={index} className="flex items-center gap-1">
                      <select
                        value={config.scale}
                        onChange={(e) => {
                          const scale = parseFloat(e.target.value)
                          const suffix = scale === 1 ? '' : `@${scale}x`
                          updateConfig(index, { scale, suffix })
                        }}
                        className="w-16 px-1 py-0.5 text-[11px] bg-neutral-50 border border-neutral-200 rounded"
                      >
                        {SCALE_OPTIONS.map((s) => (
                          <option key={s} value={s}>{s}x</option>
                        ))}
                      </select>
                      <select
                        value={config.format}
                        onChange={(e) => updateConfig(index, { format: e.target.value as ExportFormat })}
                        className="w-14 px-1 py-0.5 text-[11px] bg-neutral-50 border border-neutral-200 rounded"
                      >
                        <option value="png">PNG</option>
                        <option value="jpg">JPG</option>
                        <option value="svg">SVG</option>
                      </select>
                      <input
                        type="text"
                        value={config.suffix}
                        onChange={(e) => updateConfig(index, { suffix: e.target.value })}
                        placeholder="суффикс"
                        className="flex-1 px-1 py-0.5 text-[11px] bg-neutral-50 border border-neutral-200 rounded"
                      />
                      {configs.length > 1 && (
                        <button
                          onClick={() => removeConfig(index)}
                          className="p-0.5 text-neutral-400 hover:text-red-600"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  onClick={addConfig}
                  className="w-full px-2 py-1 text-[11px] text-neutral-500 hover:text-neutral-700 flex items-center justify-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  Добавить
                </button>

                <div className="flex gap-1">
                  <button
                    onClick={() => setShowAdvanced(false)}
                    className="flex-1 px-2 py-1.5 text-xs bg-neutral-100 text-neutral-600 rounded hover:bg-neutral-200"
                  >
                    Назад
                  </button>
                  <button
                    onClick={handleExportAll}
                    className="flex-1 px-2 py-1.5 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    Экспортировать ({configs.length})
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
