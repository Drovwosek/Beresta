import { Line } from 'react-konva'
import { useEditorStore } from '@/stores'
import { useState, useCallback } from 'react'

export function Guides() {
  const guides = useEditorStore((s) => s.guides)
  const zoom = useEditorStore((s) => s.zoom)
  const panX = useEditorStore((s) => s.panX)
  const panY = useEditorStore((s) => s.panY)
  const updateGuide = useEditorStore((s) => s.updateGuide)
  const removeGuide = useEditorStore((s) => s.removeGuide)

  const [, setDraggingGuideId] = useState<string | null>(null)

  const handleDragStart = useCallback((id: string) => {
    setDraggingGuideId(id)
  }, [])

  const handleDragMove = useCallback(
    (id: string, e: any) => {
      const guide = guides.find((g) => g.id === id)
      if (!guide) return

      // Get position relative to stage
      const pos = e.target.position()

      // Convert to canvas coordinates
      if (guide.type === 'horizontal') {
        const canvasY = (pos.y - panY) / zoom
        updateGuide(id, canvasY)
      } else {
        const canvasX = (pos.x - panX) / zoom
        updateGuide(id, canvasX)
      }
    },
    [guides, zoom, panX, panY, updateGuide]
  )

  const handleDragEnd = useCallback(
    (id: string, e: any) => {
      setDraggingGuideId(null)

      const guide = guides.find((g) => g.id === id)
      if (!guide) return

      // Get position relative to stage
      const pos = e.target.position()

      // If dragged back to ruler area, remove the guide
      if (guide.type === 'horizontal') {
        // Check if dragged above top edge (ruler area)
        if (pos.y < 30) {
          removeGuide(id)
        }
      } else {
        // Check if dragged left of left edge (ruler area)
        if (pos.x < 30) {
          removeGuide(id)
        }
      }
    },
    [guides, removeGuide]
  )

  return (
    <>
      {guides.map((guide) => {
        // Convert canvas position to stage position
        const stagePos = guide.type === 'horizontal'
          ? panY + guide.position * zoom
          : panX + guide.position * zoom

        return (
          <Line
            key={guide.id}
            points={
              guide.type === 'horizontal'
                ? [0, stagePos, 10000, stagePos] // Horizontal line
                : [stagePos, 0, stagePos, 10000] // Vertical line
            }
            stroke="#00A3FF"
            strokeWidth={1 / zoom}
            dash={[4 / zoom, 4 / zoom]}
            listening={true}
            draggable={true}
            dragBoundFunc={(pos) => {
              // Constrain dragging to one axis
              if (guide.type === 'horizontal') {
                return { x: 0, y: pos.y }
              } else {
                return { x: pos.x, y: 0 }
              }
            }}
            onDragStart={() => handleDragStart(guide.id)}
            onDragMove={(e) => handleDragMove(guide.id, e)}
            onDragEnd={(e) => handleDragEnd(guide.id, e)}
            onMouseEnter={(e) => {
              const stage = e.target.getStage()
              if (stage) {
                stage.container().style.cursor = guide.type === 'horizontal' ? 'ns-resize' : 'ew-resize'
              }
            }}
            onMouseLeave={(e) => {
              const stage = e.target.getStage()
              if (stage) {
                stage.container().style.cursor = 'default'
              }
            }}
            hitStrokeWidth={10 / zoom} // Wider hit area for easier grabbing
          />
        )
      })}
    </>
  )
}
