import { Group, Arrow, Circle, Line } from 'react-konva'
import { useEditorStore } from '@/stores'
import type { NavigateToAction, OpenOverlayAction } from '@/features/elements/types'

interface ConnectionWiresProps {
  showAll?: boolean  // Show all connections or only selected element's connections
}

export function ConnectionWires({ showAll = false }: ConnectionWiresProps) {
  const prototypeMode = useEditorStore((s) => s.prototypeMode)
  const prototypeConnections = useEditorStore((s) => s.prototypeConnections)
  const elements = useEditorStore((s) => s.elements)
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const zoom = useEditorStore((s) => s.zoom)

  // Only show wires in prototype mode or when hovering
  if (!prototypeMode && !showAll) return null

  const connections = Object.values(prototypeConnections)

  // Filter connections based on selection if not showing all
  const visibleConnections = showAll
    ? connections
    : connections.filter((conn) => selectedIds.includes(conn.sourceId))

  return (
    <Group>
      {visibleConnections.map((connection) => {
        const sourceElement = elements[connection.sourceId]
        if (!sourceElement) return null

        // Get source element center-right position (for wire start)
        const sourceX = sourceElement.x + sourceElement.width
        const sourceY = sourceElement.y + sourceElement.height / 2

        // Render wires for each interaction
        return connection.interactions.map((interaction) => {
          const action = interaction.action

          // Get destination element for navigate-to and open-overlay actions
          let destinationId: string | null = null
          if (action.type === 'navigate-to') {
            destinationId = (action as NavigateToAction).destinationId
          } else if (action.type === 'open-overlay') {
            destinationId = (action as OpenOverlayAction).overlayId
          }

          if (!destinationId) {
            // For back, open-link, etc. - show a short wire
            return (
              <Group key={`${connection.id}-${interaction.id}`}>
                {/* Short wire with icon */}
                <Arrow
                  points={[sourceX, sourceY, sourceX + 50, sourceY]}
                  stroke="#0066FF"
                  strokeWidth={2 / zoom}
                  fill="#0066FF"
                  pointerLength={8 / zoom}
                  pointerWidth={6 / zoom}
                  dash={action.type === 'back' ? [5 / zoom, 5 / zoom] : undefined}
                />
                <Circle
                  x={sourceX}
                  y={sourceY}
                  radius={6 / zoom}
                  fill="#FFFFFF"
                  stroke="#0066FF"
                  strokeWidth={2 / zoom}
                />
              </Group>
            )
          }

          const destElement = elements[destinationId]
          if (!destElement) return null

          // Get destination element center-left position (for wire end)
          const destX = destElement.x
          const destY = destElement.y + destElement.height / 2

          // Calculate bezier control points for curved wire
          const dx = destX - sourceX
          const controlOffset = Math.min(Math.abs(dx) * 0.5, 100)

          const cp1x = sourceX + controlOffset
          const cp1y = sourceY
          const cp2x = destX - controlOffset
          const cp2y = destY

          // Generate bezier curve points
          const curvePoints = generateBezierPoints(
            sourceX, sourceY,
            cp1x, cp1y,
            cp2x, cp2y,
            destX, destY,
            20
          )

          // Wire color based on interaction type
          const wireColor = action.type === 'open-overlay' ? '#9747FF' : '#0066FF'

          return (
            <Group key={`${connection.id}-${interaction.id}`}>
              {/* Connection wire */}
              <Line
                points={curvePoints}
                stroke={wireColor}
                strokeWidth={2 / zoom}
                tension={0}
                lineCap="round"
                lineJoin="round"
              />

              {/* Arrow head at destination */}
              <Arrow
                points={[
                  curvePoints[curvePoints.length - 4],
                  curvePoints[curvePoints.length - 3],
                  destX,
                  destY,
                ]}
                stroke={wireColor}
                strokeWidth={2 / zoom}
                fill={wireColor}
                pointerLength={8 / zoom}
                pointerWidth={6 / zoom}
              />

              {/* Source node circle */}
              <Circle
                x={sourceX}
                y={sourceY}
                radius={6 / zoom}
                fill="#FFFFFF"
                stroke={wireColor}
                strokeWidth={2 / zoom}
              />

              {/* Destination node circle */}
              <Circle
                x={destX}
                y={destY}
                radius={6 / zoom}
                fill={wireColor}
                stroke="#FFFFFF"
                strokeWidth={2 / zoom}
              />

              {/* Trigger indicator (small circle on wire) */}
              <Circle
                x={sourceX + controlOffset * 0.5}
                y={sourceY}
                radius={4 / zoom}
                fill={wireColor}
              />
            </Group>
          )
        })
      })}
    </Group>
  )
}

/**
 * Generate points along a cubic bezier curve
 */
function generateBezierPoints(
  x0: number, y0: number,
  cp1x: number, cp1y: number,
  cp2x: number, cp2y: number,
  x1: number, y1: number,
  segments: number
): number[] {
  const points: number[] = []

  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const t2 = t * t
    const t3 = t2 * t
    const mt = 1 - t
    const mt2 = mt * mt
    const mt3 = mt2 * mt

    // Cubic bezier formula
    const x = mt3 * x0 + 3 * mt2 * t * cp1x + 3 * mt * t2 * cp2x + t3 * x1
    const y = mt3 * y0 + 3 * mt2 * t * cp1y + 3 * mt * t2 * cp2y + t3 * y1

    points.push(x, y)
  }

  return points
}

/**
 * Render connection wires for selected elements only
 */
export function SelectedConnectionWires() {
  return <ConnectionWires showAll={false} />
}

/**
 * Render all connection wires (for prototype mode)
 */
export function AllConnectionWires() {
  return <ConnectionWires showAll={true} />
}
