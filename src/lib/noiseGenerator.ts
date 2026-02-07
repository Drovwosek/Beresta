import type { NoiseType } from '@/features/elements/types'

const noiseCache = new Map<string, HTMLCanvasElement>()

function getCacheKey(width: number, height: number, noiseType: NoiseType, intensity: number): string {
  // Round dimensions to nearest 50 to reuse canvases
  const w = Math.ceil(width / 50) * 50
  const h = Math.ceil(height / 50) * 50
  return `${w}x${h}-${noiseType}-${Math.round(intensity * 100)}`
}

export function generateNoiseCanvas(
  width: number,
  height: number,
  noiseType: NoiseType,
  intensity: number
): HTMLCanvasElement {
  const key = getCacheKey(width, height, noiseType, intensity)
  const cached = noiseCache.get(key)
  if (cached) return cached

  const w = Math.ceil(width / 50) * 50
  const h = Math.ceil(height / 50) * 50

  const canvas = document.createElement('canvas')
  canvas.width = Math.max(w, 1)
  canvas.height = Math.max(h, 1)

  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  const imageData = ctx.createImageData(canvas.width, canvas.height)
  const data = imageData.data
  const alpha = Math.round(intensity * 255)

  for (let i = 0; i < data.length; i += 4) {
    let value: number

    if (noiseType === 'gaussian') {
      // Box-Muller transform for gaussian noise
      const u1 = Math.random()
      const u2 = Math.random()
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
      value = Math.round(128 + z * 50)
      value = Math.max(0, Math.min(255, value))
    } else {
      // Uniform noise
      value = Math.round(Math.random() * 255)
    }

    data[i] = value     // R
    data[i + 1] = value // G
    data[i + 2] = value // B
    data[i + 3] = alpha // A
  }

  ctx.putImageData(imageData, 0, 0)

  // Limit cache size
  if (noiseCache.size > 20) {
    const firstKey = noiseCache.keys().next().value
    if (firstKey) noiseCache.delete(firstKey)
  }

  noiseCache.set(key, canvas)
  return canvas
}

export function clearNoiseCache() {
  noiseCache.clear()
}
