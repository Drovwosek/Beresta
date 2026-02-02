import { useCallback, useState } from 'react'
import { Text } from 'react-konva'
import { useEditorStore } from '@/stores'
import { applyFillToKonva } from '@/lib/gradients'
import type { TextElement } from '../types'
import { useElementDrag } from '../hooks/useElementDrag'

interface TextRendererProps {
  element: TextElement
  isSelected: boolean
}

export function TextRenderer({ element, isSelected }: TextRendererProps) {
  const currentTool = useEditorStore((s) => s.currentTool)
  const select = useEditorStore((s) => s.select)
  const [isEditing, setIsEditing] = useState(false)
  const { handleDragEnd } = useElementDrag(element.id)

  const handleClick = useCallback(() => {
    if (currentTool === 'select' && !element.locked) {
      select(element.id)
    }
  }, [currentTool, element.locked, element.id, select])

  const handleDblClick = useCallback(() => {
    if (currentTool === 'select' && !element.locked && isSelected) {
      setIsEditing(true)
    }
  }, [currentTool, element.locked, isSelected])

  if (!element.visible) return null

  const { textStyle } = element
  const fillProps = applyFillToKonva(element)

  // Blend mode
  const blendModeMap: Record<string, GlobalCompositeOperation> = {
    normal: 'source-over',
    multiply: 'multiply',
    screen: 'screen',
    overlay: 'overlay',
    darken: 'darken',
    lighten: 'lighten',
  }
  const globalCompositeOperation = blendModeMap[element.blendMode] || 'source-over'

  return (
    <>
      <Text
        // Transform
        x={element.x}
        y={element.y}
        width={element.autoWidth ? undefined : element.width}
        height={element.autoHeight ? undefined : element.height}
        rotation={element.rotation}

        // Text content
        text={element.text}

        // Text styling
        fontFamily={textStyle.fontFamily}
        fontSize={textStyle.fontSize}
        fontStyle={textStyle.fontStyle}
        fontVariant={textStyle.fontWeight.toString()}
        align={textStyle.textAlign}
        verticalAlign={textStyle.verticalAlign}
        lineHeight={textStyle.lineHeight}
        letterSpacing={textStyle.letterSpacing}
        textDecoration={textStyle.textDecoration}

        // Appearance
        {...fillProps}
        globalCompositeOperation={globalCompositeOperation}

        // Interaction
        onClick={handleClick}
        onTap={handleClick}
        onDblClick={handleDblClick}
        onDblTap={handleDblClick}
        draggable={currentTool === 'select' && !element.locked && !isEditing}
        onDragEnd={handleDragEnd}

        // Selection
        listening={!element.locked}
      />
    </>
  )
}
