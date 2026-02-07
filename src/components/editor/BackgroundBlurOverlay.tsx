import { useMemo } from 'react'
import { useEditorStore } from '@/stores'
import type { Element } from '@/features/elements/types'

/**
 * Renders HTML overlay divs with CSS backdrop-filter: blur()
 * for elements that have a background-blur effect.
 * Positioned over the Konva canvas using screen coordinates.
 */
export function BackgroundBlurOverlay() {
  const elements = useEditorStore((s) => s.elements)
  const zoom = useEditorStore((s) => s.zoom)
  const panX = useEditorStore((s) => s.panX)
  const panY = useEditorStore((s) => s.panY)

  // Find all visible elements with background-blur effect
  const blurElements = useMemo(() => {
    return Object.values(elements).filter((el) => {
      if (!el.visible) return false
      return el.effects?.some((e) => e.type === 'background-blur')
    })
  }, [elements])

  if (blurElements.length === 0) return null

  return (
    <>
      {blurElements.map((el) => {
        const bgBlur = el.effects?.find((e) => e.type === 'background-blur')
        if (!bgBlur || bgBlur.type !== 'background-blur') return null

        return (
          <BlurDiv
            key={el.id}
            element={el}
            blurRadius={bgBlur.blur}
            zoom={zoom}
            panX={panX}
            panY={panY}
          />
        )
      })}
    </>
  )
}

interface BlurDivProps {
  element: Element
  blurRadius: number
  zoom: number
  panX: number
  panY: number
}

function BlurDiv({ element, blurRadius, zoom, panX, panY }: BlurDivProps) {
  // Convert canvas coordinates to screen coordinates
  const screenX = element.x * zoom + panX
  const screenY = element.y * zoom + panY
  const screenWidth = element.width * zoom
  const screenHeight = element.height * zoom

  // Get corner radius for clipping
  const cornerRadius = getCornerRadius(element)

  return (
    <div
      style={{
        position: 'absolute',
        left: screenX,
        top: screenY,
        width: screenWidth,
        height: screenHeight,
        backdropFilter: `blur(${blurRadius * zoom}px)`,
        WebkitBackdropFilter: `blur(${blurRadius * zoom}px)`,
        borderRadius: cornerRadius ? `${cornerRadius * zoom}px` : undefined,
        pointerEvents: 'none',
        transform: element.rotation ? `rotate(${element.rotation}deg)` : undefined,
        transformOrigin: '0 0',
        zIndex: 1,
      }}
    />
  )
}

function getCornerRadius(element: Element): number {
  if ('cornerRadius' in element && element.cornerRadius) {
    const cr = element.cornerRadius as { uniform?: boolean; topLeft?: number }
    if (cr.uniform) {
      return cr.topLeft || 0
    }
  }
  return 0
}
