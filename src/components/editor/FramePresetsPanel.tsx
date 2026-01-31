import { useState } from 'react'
import { Monitor, Tablet, Smartphone, Watch, Share2 } from 'lucide-react'
import { useEditorStore } from '@/stores'
import { FRAME_PRESETS } from '@/features/elements/constants'

const categoryIcons = {
  Desktop: Monitor,
  Tablet: Tablet,
  Phone: Smartphone,
  Watch: Watch,
  Social: Share2,
}

export function FramePresetsPanel() {
  const [selectedCategory, setSelectedCategory] = useState<string>('Phone')
  const addElement = useEditorStore((s) => s.addElement)
  const screenToCanvas = useEditorStore((s) => s.screenToCanvas)

  const categories = Array.from(new Set(FRAME_PRESETS.map((p) => p.category)))
  const filteredPresets = FRAME_PRESETS.filter((p) => p.category === selectedCategory)

  const createFrame = (preset: (typeof FRAME_PRESETS)[0]) => {
    // Create frame at center of viewport
    const canvasPos = screenToCanvas(window.innerWidth / 2, window.innerHeight / 2)

    addElement({
      type: 'frame',
      name: preset.name,
      x: canvasPos.x - preset.width / 2,
      y: canvasPos.y - preset.height / 2,
      width: preset.width,
      height: preset.height,
      rotation: 0,
      parentId: null,
      visible: true,
      locked: false,
      opacity: 1,
      blendMode: 'normal',
      fills: [{ type: 'solid', color: '#FFFFFF', opacity: 1 }],
      strokes: [
        {
          color: '#E5E5E5',
          width: 1,
          opacity: 1,
          align: 'center',
          cap: 'round',
          join: 'round',
        },
      ],
      effects: [],
      clipContent: true,
      cornerRadius: { topLeft: 0, topRight: 0, bottomRight: 0, bottomLeft: 0, uniform: true },
    } as any)
  }

  return (
    <div className="h-full flex flex-col">
      {/* Category Tabs */}
      <div className="flex gap-1 p-2 border-b border-neutral-200 overflow-x-auto">
        {categories.map((category) => {
          const Icon = categoryIcons[category as keyof typeof categoryIcons]
          return (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded text-xs transition-colors whitespace-nowrap ${
                selectedCategory === category
                  ? 'bg-blue-500 text-white'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              }`}
            >
              {Icon && <Icon className="w-3 h-3" />}
              <span>{category}</span>
            </button>
          )
        })}
      </div>

      {/* Presets Grid */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-1 gap-2">
          {filteredPresets.map((preset, index) => (
            <button
              key={index}
              onClick={() => createFrame(preset)}
              className="w-full px-3 py-2 bg-white border border-neutral-200 rounded hover:border-blue-500 hover:bg-blue-50 transition-colors text-left group"
            >
              <div className="text-sm font-medium text-neutral-900 group-hover:text-blue-600">
                {preset.name}
              </div>
              <div className="text-xs text-neutral-500 mt-0.5">
                {preset.width} × {preset.height}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
