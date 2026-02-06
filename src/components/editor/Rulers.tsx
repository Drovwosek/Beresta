import { useMemo, useCallback } from 'react'
import { useEditorStore } from '@/stores'

interface RulersProps {
  containerWidth: number
  containerHeight: number
}

const RULER_SIZE = 20 // Width/height of ruler in pixels

export function Rulers({ containerWidth, containerHeight }: RulersProps) {
  const zoom = useEditorStore((s) => s.zoom)
  const panX = useEditorStore((s) => s.panX)
  const panY = useEditorStore((s) => s.panY)
  const showRulers = useEditorStore((s) => s.showRulers)
  const addGuide = useEditorStore((s) => s.addGuide)

  // Calculate tick marks for horizontal ruler
  const horizontalTicks = useMemo(() => {
    if (!showRulers) return []

    const ticks: Array<{ x: number; value: number; isLarge: boolean }> = []
    const step = zoom >= 1 ? 100 : zoom >= 0.5 ? 200 : 500 // Adjust step based on zoom
    const smallStep = step / 10

    // Calculate visible canvas range
    const startX = Math.floor(-panX / zoom / smallStep) * smallStep
    const endX = Math.ceil((containerWidth - panX) / zoom / smallStep) * smallStep

    for (let x = startX; x <= endX; x += smallStep) {
      const screenX = x * zoom + panX
      if (screenX >= 0 && screenX <= containerWidth) {
        ticks.push({
          x: screenX,
          value: x,
          isLarge: x % step === 0,
        })
      }
    }

    return ticks
  }, [zoom, panX, containerWidth, showRulers])

  // Calculate tick marks for vertical ruler
  const verticalTicks = useMemo(() => {
    if (!showRulers) return []

    const ticks: Array<{ y: number; value: number; isLarge: boolean }> = []
    const step = zoom >= 1 ? 100 : zoom >= 0.5 ? 200 : 500
    const smallStep = step / 10

    // Calculate visible canvas range
    const startY = Math.floor(-panY / zoom / smallStep) * smallStep
    const endY = Math.ceil((containerHeight - panY) / zoom / smallStep) * smallStep

    for (let y = startY; y <= endY; y += smallStep) {
      const screenY = y * zoom + panY
      if (screenY >= 0 && screenY <= containerHeight) {
        ticks.push({
          y: screenY,
          value: y,
          isLarge: y % step === 0,
        })
      }
    }

    return ticks
  }, [zoom, panY, containerHeight, showRulers])

  // Handle drag from horizontal ruler to create guide
  const handleHorizontalRulerMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()

      // Get canvas Y position where guide should be created
      const canvasY = (e.clientY - RULER_SIZE - panY) / zoom

      // Create guide
      addGuide('horizontal', canvasY)
    },
    [zoom, panY, addGuide]
  )

  // Handle drag from vertical ruler to create guide
  const handleVerticalRulerMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()

      // Get canvas X position where guide should be created
      const canvasX = (e.clientX - RULER_SIZE - panX) / zoom

      // Create guide
      addGuide('vertical', canvasX)
    },
    [zoom, panX, addGuide]
  )

  if (!showRulers) return null

  return (
    <>
      {/* Horizontal Ruler (Top) */}
      <div
        className="absolute top-0 left-0 right-0 bg-gray-100 border-b border-gray-300 select-none cursor-ns-resize"
        style={{ height: RULER_SIZE, marginLeft: RULER_SIZE }}
        onMouseDown={handleHorizontalRulerMouseDown}
        title="Перетащите для создания горизонтальной направляющей"
      >
        <svg width="100%" height={RULER_SIZE}>
          {horizontalTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={tick.x}
                y1={tick.isLarge ? 0 : RULER_SIZE - 5}
                x2={tick.x}
                y2={RULER_SIZE}
                stroke="#666"
                strokeWidth={tick.isLarge ? 1 : 0.5}
              />
              {tick.isLarge && (
                <text
                  x={tick.x + 2}
                  y={12}
                  fontSize="9"
                  fill="#333"
                  fontFamily="monospace"
                >
                  {tick.value}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>

      {/* Vertical Ruler (Left) */}
      <div
        className="absolute top-0 left-0 bottom-0 bg-gray-100 border-r border-gray-300 select-none cursor-ew-resize"
        style={{ width: RULER_SIZE, marginTop: RULER_SIZE }}
        onMouseDown={handleVerticalRulerMouseDown}
        title="Перетащите для создания вертикальной направляющей"
      >
        <svg width={RULER_SIZE} height="100%">
          {verticalTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={tick.isLarge ? 0 : RULER_SIZE - 5}
                y1={tick.y}
                x2={RULER_SIZE}
                y2={tick.y}
                stroke="#666"
                strokeWidth={tick.isLarge ? 1 : 0.5}
              />
              {tick.isLarge && (
                <text
                  x={3}
                  y={tick.y - 2}
                  fontSize="9"
                  fill="#333"
                  fontFamily="monospace"
                  transform={`rotate(-90 ${RULER_SIZE / 2} ${tick.y})`}
                >
                  {tick.value}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>

      {/* Corner square */}
      <div
        className="absolute top-0 left-0 bg-gray-100 border-r border-b border-gray-300"
        style={{ width: RULER_SIZE, height: RULER_SIZE }}
      />
    </>
  )
}
