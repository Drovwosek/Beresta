import { useCallback } from 'react'
import type Konva from 'konva'
import { useEditorStore } from '@/stores'
import { downloadSVG } from './svgExporter'

export function useExport(stageRef: React.RefObject<Konva.Stage | null>) {
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const elements = useEditorStore((s) => s.elements)
  const documentName = useEditorStore((s) => s.documentName)

  const downloadURI = useCallback((uri: string, name: string) => {
    const link = document.createElement('a')
    link.download = name
    link.href = uri
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [])

  const getBaseName = useCallback((isSelection: boolean) => {
    return isSelection ? 'selection' : (documentName || 'canvas')
  }, [documentName])

  const getSelectionBounds = useCallback(() => {
    const selectedElements = selectedIds.map((id) => elements[id]).filter(Boolean)
    if (selectedElements.length === 0) return null

    return selectedElements.reduce(
      (acc, el) => ({
        minX: Math.min(acc.minX, el.x),
        minY: Math.min(acc.minY, el.y),
        maxX: Math.max(acc.maxX, el.x + el.width),
        maxY: Math.max(acc.maxY, el.y + el.height),
      }),
      { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }
    )
  }, [selectedIds, elements])

  const exportToPNG = useCallback(
    (exportSelection = false, scale = 2, suffix = '') => {
      const stage = stageRef.current
      if (!stage) return

      const baseName = getBaseName(exportSelection)
      const fileName = `${baseName}${suffix}.png`

      if (exportSelection && selectedIds.length > 0) {
        const bounds = getSelectionBounds()
        if (!bounds) return

        const dataURL = stage.toDataURL({
          x: bounds.minX,
          y: bounds.minY,
          width: bounds.maxX - bounds.minX,
          height: bounds.maxY - bounds.minY,
          pixelRatio: scale,
        })
        downloadURI(dataURL, fileName)
      } else {
        const dataURL = stage.toDataURL({ pixelRatio: scale })
        downloadURI(dataURL, fileName)
      }
    },
    [stageRef, selectedIds, getSelectionBounds, getBaseName, downloadURI]
  )

  const exportToJPG = useCallback(
    (exportSelection = false, scale = 2, suffix = '') => {
      const stage = stageRef.current
      if (!stage) return

      const baseName = getBaseName(exportSelection)
      const fileName = `${baseName}${suffix}.jpg`

      if (exportSelection && selectedIds.length > 0) {
        const bounds = getSelectionBounds()
        if (!bounds) return

        const dataURL = stage.toDataURL({
          x: bounds.minX,
          y: bounds.minY,
          width: bounds.maxX - bounds.minX,
          height: bounds.maxY - bounds.minY,
          mimeType: 'image/jpeg',
          quality: 0.9,
          pixelRatio: scale,
        })
        downloadURI(dataURL, fileName)
      } else {
        const dataURL = stage.toDataURL({
          mimeType: 'image/jpeg',
          quality: 0.9,
          pixelRatio: scale,
        })
        downloadURI(dataURL, fileName)
      }
    },
    [stageRef, selectedIds, getSelectionBounds, getBaseName, downloadURI]
  )

  const exportToSVG = useCallback(
    (exportSelection = false) => {
      const baseName = getBaseName(exportSelection)

      if (exportSelection && selectedIds.length > 0) {
        const selectedElements = selectedIds.map((id) => elements[id]).filter(Boolean)
        downloadSVG(selectedElements, `${baseName}.svg`)
      } else {
        const allElements = Object.values(elements).filter((el) => el.visible)
        downloadSVG(allElements, `${baseName}.svg`)
      }
    },
    [selectedIds, elements, getBaseName]
  )

  return {
    exportToPNG,
    exportToJPG,
    exportToSVG,
  }
}
