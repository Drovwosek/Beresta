import { Layer, Line } from 'react-konva'
import { useEditorStore } from '@/stores'
import { useEffect } from 'react'

/**
 * SnapIndicator - показывает красную линию при snap к guide
 * Линия отображается на 100ms
 */
export function SnapIndicator() {
  const canvasWidth = useEditorStore((s) => s.canvasWidth)
  const canvasHeight = useEditorStore((s) => s.canvasHeight)
  const snapLine = useEditorStore((s) => s.snapLine)

  // Автоматически скрыть линию через 100ms
  useEffect(() => {
    if (snapLine) {
      const timer = setTimeout(() => {
        useEditorStore.getState().clearSnapLine()
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [snapLine])

  if (!snapLine) return null

  // Vertical line (guides имеют X position)
  if (snapLine.type === 'vertical') {
    return (
      <Layer listening={false}>
        <Line
          points={[snapLine.position, 0, snapLine.position, canvasHeight]}
          stroke="#FF0000"
          strokeWidth={1}
          listening={false}
        />
      </Layer>
    )
  }

  // Horizontal line (guides имеют Y position)
  return (
    <Layer listening={false}>
      <Line
        points={[0, snapLine.position, canvasWidth, snapLine.position]}
        stroke="#FF0000"
        strokeWidth={1}
        listening={false}
      />
    </Layer>
  )
}
