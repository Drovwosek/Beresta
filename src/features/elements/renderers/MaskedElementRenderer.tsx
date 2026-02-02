import { Group, Line } from 'react-konva'
import type { Context } from 'konva/lib/Context'
import type { Element, PathElement, RectangleElement, PolygonElement, StarElement, ArcElement } from '../types'
import { ElementRenderer } from './ElementRenderer'

interface MaskedElementRendererProps {
  element: Element
  maskElement: Element
  isSelected: boolean
}

/**
 * Generates canvas path commands for clipping based on element type
 */
function generateClipPath(ctx: Context, mask: Element) {
  const canvas = ctx._context
  canvas.beginPath()

  switch (mask.type) {
    case 'rectangle': {
      const rect = mask as RectangleElement
      const cr = rect.cornerRadius
      const x = mask.x
      const y = mask.y
      const w = mask.width
      const h = mask.height

      if (cr.uniform && cr.topLeft > 0) {
        const r = Math.min(cr.topLeft, w / 2, h / 2)
        canvas.moveTo(x + r, y)
        canvas.arcTo(x + w, y, x + w, y + h, r)
        canvas.arcTo(x + w, y + h, x, y + h, r)
        canvas.arcTo(x, y + h, x, y, r)
        canvas.arcTo(x, y, x + w, y, r)
      } else {
        canvas.rect(x, y, w, h)
      }
      break
    }

    case 'ellipse': {
      const cx = mask.x + mask.width / 2
      const cy = mask.y + mask.height / 2
      const rx = mask.width / 2
      const ry = mask.height / 2
      canvas.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
      break
    }

    case 'polygon': {
      const poly = mask as PolygonElement
      if (poly.points && poly.points.length > 0) {
        const firstPoint = poly.points[0]
        canvas.moveTo(mask.x + firstPoint.x, mask.y + firstPoint.y)
        for (let i = 1; i < poly.points.length; i++) {
          const p = poly.points[i]
          canvas.lineTo(mask.x + p.x, mask.y + p.y)
        }
        canvas.closePath()
      }
      break
    }

    case 'star': {
      const star = mask as StarElement
      if (star.points && star.points.length > 0) {
        const firstPoint = star.points[0]
        canvas.moveTo(mask.x + firstPoint.x, mask.y + firstPoint.y)
        for (let i = 1; i < star.points.length; i++) {
          const p = star.points[i]
          canvas.lineTo(mask.x + p.x, mask.y + p.y)
        }
        canvas.closePath()
      }
      break
    }

    case 'arc': {
      const arc = mask as ArcElement
      const cx = mask.x + mask.width / 2
      const cy = mask.y + mask.height / 2
      const outerRadius = Math.min(mask.width, mask.height) / 2
      const innerRadius = outerRadius * arc.innerRadius
      const startRad = (arc.startAngle * Math.PI) / 180
      const endRad = (arc.endAngle * Math.PI) / 180

      canvas.arc(cx, cy, outerRadius, startRad, endRad)
      if (innerRadius > 0) {
        canvas.arc(cx, cy, innerRadius, endRad, startRad, true)
      } else {
        canvas.lineTo(cx, cy)
      }
      canvas.closePath()
      break
    }

    case 'path': {
      const path = mask as PathElement
      if (path.points && path.points.length > 0) {
        const firstPoint = path.points[0]
        canvas.moveTo(mask.x + firstPoint.x, mask.y + firstPoint.y)

        for (let i = 1; i < path.points.length; i++) {
          const p = path.points[i]
          const cp = path.controlPoints[i]
          const prevCp = path.controlPoints[i - 1]

          // Check if we have control points for a Bezier curve
          if ((prevCp?.cp2 || cp?.cp1)) {
            const cp1 = prevCp?.cp2 || path.points[i - 1]
            const cp2 = cp?.cp1 || p
            canvas.bezierCurveTo(
              mask.x + cp1.x,
              mask.y + cp1.y,
              mask.x + cp2.x,
              mask.y + cp2.y,
              mask.x + p.x,
              mask.y + p.y
            )
          } else {
            canvas.lineTo(mask.x + p.x, mask.y + p.y)
          }
        }

        if (path.closed) {
          canvas.closePath()
        }
      }
      break
    }

    default:
      // Fallback to bounding box
      canvas.rect(mask.x, mask.y, mask.width, mask.height)
  }
}

export function MaskedElementRenderer({
  element,
  maskElement,
  isSelected,
}: MaskedElementRendererProps) {
  const clipFunc = (ctx: Context) => {
    generateClipPath(ctx, maskElement)
  }

  return (
    <>
      <Group clipFunc={clipFunc}>
        <ElementRenderer element={element} isSelected={isSelected} />
      </Group>

      {/* Show mask outline if maskVisible is true */}
      {maskElement.maskVisible && maskElement.type === 'path' && (
        <Line
          points={(maskElement as PathElement).points.flatMap((p) => [
            maskElement.x + p.x,
            maskElement.y + p.y,
          ])}
          stroke="#FF00FF"
          strokeWidth={1}
          dash={[4, 4]}
          closed={(maskElement as PathElement).closed}
          listening={false}
        />
      )}
    </>
  )
}
