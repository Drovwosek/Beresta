import { useMemo, useRef, useEffect } from 'react'
import { useEditorStore } from '@/stores'
import type { Element, NoiseEffect } from '@/features/elements/types'
import { generateNoiseCanvas } from '@/lib/noiseGenerator'

export function NoiseOverlay() {
  const elements = useEditorStore((s) => s.elements)
  const zoom = useEditorStore((s) => s.zoom)
  const panX = useEditorStore((s) => s.panX)
  const panY = useEditorStore((s) => s.panY)

  const noiseElements = useMemo(() => {
    return Object.values(elements).filter((el) => {
      if (!el.visible) return false
      return el.effects?.some((e) => e.type === 'noise')
    })
  }, [elements])

  if (noiseElements.length === 0) return null

  return (
    <>
      {noiseElements.map((el) => {
        const noiseEffect = el.effects?.find((e) => e.type === 'noise') as NoiseEffect | undefined
        if (!noiseEffect) return null

        return (
          <NoiseDiv
            key={el.id}
            element={el}
            noiseEffect={noiseEffect}
            zoom={zoom}
            panX={panX}
            panY={panY}
          />
        )
      })}
    </>
  )
}

interface NoiseDivProps {
  element: Element
  noiseEffect: NoiseEffect
  zoom: number
  panX: number
  panY: number
}

function NoiseDiv({ element, noiseEffect, zoom, panX, panY }: NoiseDivProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const divRef = useRef<HTMLDivElement>(null)

  const screenX = element.x * zoom + panX
  const screenY = element.y * zoom + panY
  const screenWidth = element.width * zoom
  const screenHeight = element.height * zoom

  const cornerRadius = getCornerRadius(element)

  useEffect(() => {
    if (!divRef.current) return

    const noiseCanvas = generateNoiseCanvas(
      element.width,
      element.height,
      noiseEffect.noiseType,
      noiseEffect.intensity
    )
    canvasRef.current = noiseCanvas

    divRef.current.style.backgroundImage = `url(${noiseCanvas.toDataURL()})`
    divRef.current.style.backgroundSize = `${element.width * zoom}px ${element.height * zoom}px`
  }, [element.width, element.height, noiseEffect.noiseType, noiseEffect.intensity, zoom])

  return (
    <div
      ref={divRef}
      style={{
        position: 'absolute',
        left: screenX,
        top: screenY,
        width: screenWidth,
        height: screenHeight,
        borderRadius: cornerRadius ? `${cornerRadius * zoom}px` : undefined,
        pointerEvents: 'none',
        transform: element.rotation ? `rotate(${element.rotation}deg)` : undefined,
        transformOrigin: '0 0',
        zIndex: 2,
        overflow: 'hidden',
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
  if (element.type === 'ellipse') {
    return Math.max(element.width, element.height)
  }
  return 0
}
