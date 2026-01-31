import {
  AlignHorizontalJustifyStart,
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignVerticalJustifyStart,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  AlignHorizontalSpaceBetween,
  AlignVerticalSpaceBetween,
} from 'lucide-react'
import { useEditorStore } from '@/stores'

export function AlignmentToolbar() {
  const alignLeft = useEditorStore((s) => s.alignLeft)
  const alignCenter = useEditorStore((s) => s.alignCenter)
  const alignRight = useEditorStore((s) => s.alignRight)
  const alignTop = useEditorStore((s) => s.alignTop)
  const alignMiddle = useEditorStore((s) => s.alignMiddle)
  const alignBottom = useEditorStore((s) => s.alignBottom)
  const distributeHorizontal = useEditorStore((s) => s.distributeHorizontal)
  const distributeVertical = useEditorStore((s) => s.distributeVertical)

  return (
    <div className="space-y-2">
      <div className="text-xs text-neutral-500 mb-1">Выравнивание</div>

      {/* Horizontal alignment */}
      <div className="flex gap-1">
        <button
          onClick={alignLeft}
          className="flex-1 px-2 py-1.5 bg-neutral-100 text-neutral-600 rounded hover:bg-neutral-200 transition-colors"
          title="Выровнять по левому краю"
        >
          <AlignHorizontalJustifyStart className="w-4 h-4 mx-auto" />
        </button>
        <button
          onClick={alignCenter}
          className="flex-1 px-2 py-1.5 bg-neutral-100 text-neutral-600 rounded hover:bg-neutral-200 transition-colors"
          title="Выровнять по горизонтальному центру"
        >
          <AlignHorizontalJustifyCenter className="w-4 h-4 mx-auto" />
        </button>
        <button
          onClick={alignRight}
          className="flex-1 px-2 py-1.5 bg-neutral-100 text-neutral-600 rounded hover:bg-neutral-200 transition-colors"
          title="Выровнять по правому краю"
        >
          <AlignHorizontalJustifyEnd className="w-4 h-4 mx-auto" />
        </button>
      </div>

      {/* Vertical alignment */}
      <div className="flex gap-1">
        <button
          onClick={alignTop}
          className="flex-1 px-2 py-1.5 bg-neutral-100 text-neutral-600 rounded hover:bg-neutral-200 transition-colors"
          title="Выровнять по верхнему краю"
        >
          <AlignVerticalJustifyStart className="w-4 h-4 mx-auto" />
        </button>
        <button
          onClick={alignMiddle}
          className="flex-1 px-2 py-1.5 bg-neutral-100 text-neutral-600 rounded hover:bg-neutral-200 transition-colors"
          title="Выровнять по вертикальному центру"
        >
          <AlignVerticalJustifyCenter className="w-4 h-4 mx-auto" />
        </button>
        <button
          onClick={alignBottom}
          className="flex-1 px-2 py-1.5 bg-neutral-100 text-neutral-600 rounded hover:bg-neutral-200 transition-colors"
          title="Выровнять по нижнему краю"
        >
          <AlignVerticalJustifyEnd className="w-4 h-4 mx-auto" />
        </button>
      </div>

      <div className="text-xs text-neutral-500 mb-1 mt-3">Распределение</div>

      {/* Distribution */}
      <div className="flex gap-1">
        <button
          onClick={distributeHorizontal}
          className="flex-1 px-2 py-1.5 bg-neutral-100 text-neutral-600 rounded hover:bg-neutral-200 transition-colors"
          title="Равномерно распределить по горизонтали"
        >
          <AlignHorizontalSpaceBetween className="w-4 h-4 mx-auto" />
        </button>
        <button
          onClick={distributeVertical}
          className="flex-1 px-2 py-1.5 bg-neutral-100 text-neutral-600 rounded hover:bg-neutral-200 transition-colors"
          title="Равномерно распределить по вертикали"
        >
          <AlignVerticalSpaceBetween className="w-4 h-4 mx-auto" />
        </button>
      </div>
    </div>
  )
}
