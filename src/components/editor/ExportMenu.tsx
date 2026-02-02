import { useState } from 'react'
import { Download, ChevronDown } from 'lucide-react'
import { useExport } from '@/lib/useExport'
import { useStageRef } from '@/contexts/StageContext'

export function ExportMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const stageRef = useStageRef()
  const { exportToPNG, exportToJPG, exportToSVG } = useExport(stageRef)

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
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />

          {/* Menu */}
          <div className="absolute bottom-full left-0 mb-2 w-48 bg-white border border-neutral-200 rounded shadow-lg z-20">
            <div className="p-1">
              <button
                onClick={() => {
                  exportToPNG(false)
                  setIsOpen(false)
                }}
                className="w-full px-3 py-2 text-left text-sm text-neutral-700 hover:bg-neutral-100 rounded transition-colors"
              >
                Экспорт Canvas в PNG
              </button>
              <button
                onClick={() => {
                  exportToPNG(true)
                  setIsOpen(false)
                }}
                className="w-full px-3 py-2 text-left text-sm text-neutral-700 hover:bg-neutral-100 rounded transition-colors"
              >
                Экспорт Selection в PNG
              </button>
              <div className="my-1 border-t border-neutral-200" />
              <button
                onClick={() => {
                  exportToJPG(false)
                  setIsOpen(false)
                }}
                className="w-full px-3 py-2 text-left text-sm text-neutral-700 hover:bg-neutral-100 rounded transition-colors"
              >
                Экспорт Canvas в JPG
              </button>
              <button
                onClick={() => {
                  exportToJPG(true)
                  setIsOpen(false)
                }}
                className="w-full px-3 py-2 text-left text-sm text-neutral-700 hover:bg-neutral-100 rounded transition-colors"
              >
                Экспорт Selection в JPG
              </button>
              <div className="my-1 border-t border-neutral-200" />
              <button
                onClick={() => {
                  exportToSVG(false)
                  setIsOpen(false)
                }}
                className="w-full px-3 py-2 text-left text-sm text-neutral-700 hover:bg-neutral-100 rounded transition-colors"
              >
                Экспорт Canvas в SVG
              </button>
              <button
                onClick={() => {
                  exportToSVG(true)
                  setIsOpen(false)
                }}
                className="w-full px-3 py-2 text-left text-sm text-neutral-700 hover:bg-neutral-100 rounded transition-colors"
              >
                Экспорт Selection в SVG
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
