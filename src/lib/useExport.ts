import { useCallback } from 'react'
import type Konva from 'konva'
import { useEditorStore } from '@/stores'
import { downloadSVG } from './svgExporter'

export function useExport(stageRef: React.RefObject<Konva.Stage | null>) {
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const elements = useEditorStore((s) => s.elements)

  const downloadURI = useCallback((uri: string, name: string) => {
    const link = document.createElement('a')
    link.download = name
    link.href = uri
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [])

  const exportToPNG = useCallback(
    (exportSelection = false) => {
      const stage = stageRef.current
      if (!stage) return

      let dataURL: string

      if (exportSelection && selectedIds.length > 0) {
        // Export selection bounds
        const selectedElements = selectedIds.map((id) => elements[id]).filter(Boolean)

        // Calculate bounds of selected elements
        const bounds = selectedElements.reduce(
          (acc, el) => ({
            minX: Math.min(acc.minX, el.x),
            minY: Math.min(acc.minY, el.y),
            maxX: Math.max(acc.maxX, el.x + el.width),
            maxY: Math.max(acc.maxY, el.y + el.height),
          }),
          { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }
        )

        const width = bounds.maxX - bounds.minX
        const height = bounds.maxY - bounds.minY

        dataURL = stage.toDataURL({
          x: bounds.minX,
          y: bounds.minY,
          width,
          height,
          pixelRatio: 2,
        })

        downloadURI(dataURL, 'selection.png')
      } else {
        // Export entire canvas
        dataURL = stage.toDataURL({
          pixelRatio: 2,
        })

        downloadURI(dataURL, 'canvas.png')
      }
    },
    [stageRef, selectedIds, elements, downloadURI]
  )

  const exportToJPG = useCallback(
    (exportSelection = false) => {
      const stage = stageRef.current
      if (!stage) return

      let dataURL: string

      if (exportSelection && selectedIds.length > 0) {
        // Export selection bounds
        const selectedElements = selectedIds.map((id) => elements[id]).filter(Boolean)

        // Calculate bounds of selected elements
        const bounds = selectedElements.reduce(
          (acc, el) => ({
            minX: Math.min(acc.minX, el.x),
            minY: Math.min(acc.minY, el.y),
            maxX: Math.max(acc.maxX, el.x + el.width),
            maxY: Math.max(acc.maxY, el.y + el.height),
          }),
          { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }
        )

        const width = bounds.maxX - bounds.minX
        const height = bounds.maxY - bounds.minY

        dataURL = stage.toDataURL({
          x: bounds.minX,
          y: bounds.minY,
          width,
          height,
          mimeType: 'image/jpeg',
          quality: 0.9,
          pixelRatio: 2,
        })

        downloadURI(dataURL, 'selection.jpg')
      } else {
        // Export entire canvas
        dataURL = stage.toDataURL({
          mimeType: 'image/jpeg',
          quality: 0.9,
          pixelRatio: 2,
        })

        downloadURI(dataURL, 'canvas.jpg')
      }
    },
    [stageRef, selectedIds, elements, downloadURI]
  )

  const exportToSVG = useCallback(
    (exportSelection = false) => {
      if (exportSelection && selectedIds.length > 0) {
        // Export selected elements
        const selectedElements = selectedIds.map((id) => elements[id]).filter(Boolean)
        downloadSVG(selectedElements, 'selection.svg')
      } else {
        // Export all visible elements
        const allElements = Object.values(elements).filter((el) => el.visible)
        downloadSVG(allElements, 'canvas.svg')
      }
    },
    [selectedIds, elements]
  )

  return {
    exportToPNG,
    exportToJPG,
    exportToSVG,
  }
}
