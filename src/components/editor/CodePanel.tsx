import { useMemo } from 'react'
import { Copy, Check } from 'lucide-react'
import { useEditorStore } from '@/stores'
import { generateCSS } from '@/lib/cssGenerator'
import { useState } from 'react'

export function CodePanel() {
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const elements = useEditorStore((s) => s.elements)
  const [copied, setCopied] = useState(false)

  const selectedElement = selectedIds.length === 1 ? elements[selectedIds[0]] : null

  const cssCode = useMemo(() => {
    if (!selectedElement) return null
    return generateCSS(selectedElement)
  }, [selectedElement])

  const handleCopy = () => {
    if (!cssCode) return
    navigator.clipboard.writeText(cssCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  if (!selectedElement) {
    return (
      <div className="p-4 text-center text-xs text-neutral-400">
        Выберите элемент для просмотра CSS
      </div>
    )
  }

  if (selectedIds.length > 1) {
    return (
      <div className="p-4 text-center text-xs text-neutral-400">
        Выберите один элемент
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-neutral-200">
        <span className="text-xs font-medium text-neutral-600">CSS</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 px-2 py-1 text-xs rounded hover:bg-neutral-100 transition-colors"
          title="Копировать CSS"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-green-500" />
              <span className="text-green-600">Скопировано</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3 text-neutral-500" />
              <span className="text-neutral-500">Копировать</span>
            </>
          )}
        </button>
      </div>

      {/* Code */}
      <div className="flex-1 overflow-auto p-3">
        <pre className="text-xs font-mono leading-5 whitespace-pre-wrap">
          <CSSHighlight code={cssCode || ''} />
        </pre>
      </div>
    </div>
  )
}

function CSSHighlight({ code }: { code: string }) {
  const lines = code.split('\n')

  return (
    <>
      {lines.map((line, i) => (
        <div key={i}>
          <HighlightLine line={line} />
        </div>
      ))}
    </>
  )
}

function HighlightLine({ line }: { line: string }) {
  // Selector line: .class-name {
  if (line.match(/^\.[a-zA-Z0-9_-]+\s*\{/)) {
    const match = line.match(/^(\.[a-zA-Z0-9_-]+)(\s*\{)/)
    if (match) {
      return (
        <>
          <span className="text-amber-600">{match[1]}</span>
          <span className="text-neutral-500">{match[2]}</span>
        </>
      )
    }
  }

  // Closing brace
  if (line.trim() === '}') {
    return <span className="text-neutral-500">{'}'}</span>
  }

  // Property: value;
  const propMatch = line.match(/^(\s+)([a-z-]+)(:\s*)(.+)(;)$/)
  if (propMatch) {
    return (
      <>
        <span>{propMatch[1]}</span>
        <span className="text-blue-600">{propMatch[2]}</span>
        <span className="text-neutral-500">{propMatch[3]}</span>
        <span className="text-emerald-600">{propMatch[4]}</span>
        <span className="text-neutral-400">{propMatch[5]}</span>
      </>
    )
  }

  return <span>{line}</span>
}
