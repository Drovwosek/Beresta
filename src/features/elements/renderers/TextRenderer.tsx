import { useCallback, useMemo, useState } from 'react'
import { Text } from 'react-konva'
import { useEditorStore } from '@/stores'
import { applyFillToKonva } from '@/lib/gradients'
import type { TextElement, TextCase, ListType } from '../types'
import { useElementDrag } from '../hooks/useElementDrag'
import { getGlobalCompositeOperation } from '@/lib/blendMode'

interface TextRendererProps {
  element: TextElement
  isSelected: boolean
}

/**
 * Apply text case transformation
 */
function applyTextCase(text: string, textCase: TextCase): string {
  switch (textCase) {
    case 'uppercase':
      return text.toUpperCase()
    case 'lowercase':
      return text.toLowerCase()
    case 'capitalize':
      return text.replace(/\b\w/g, (char) => char.toUpperCase())
    default:
      return text
  }
}

/**
 * Apply list formatting to text
 */
function applyListFormatting(text: string, listType: ListType, listIndent: number): string {
  if (listType === 'none') return text

  const lines = text.split('\n')
  const indentSpaces = ' '.repeat(Math.floor(listIndent / 4))

  return lines
    .map((line, index) => {
      if (line.trim() === '') return line

      const prefix = listType === 'bullet' ? '•' : `${index + 1}.`
      return `${indentSpaces}${prefix} ${line}`
    })
    .join('\n')
}

export function TextRenderer({ element, isSelected }: TextRendererProps) {
  const currentTool = useEditorStore((s) => s.currentTool)
  const select = useEditorStore((s) => s.select)
  const [isEditing, setIsEditing] = useState(false)
  const { handleDragEnd } = useElementDrag(element.id)

  const { textStyle } = element

  // Process text with case and list transformations
  const processedText = useMemo(() => {
    let text = element.text

    // Apply text case
    text = applyTextCase(text, textStyle.textCase || 'none')

    // Apply list formatting
    text = applyListFormatting(text, textStyle.listType || 'none', textStyle.listIndent || 20)

    return text
  }, [element.text, textStyle.textCase, textStyle.listType, textStyle.listIndent])

  // Memoized computed values
  const fillProps = useMemo(() => applyFillToKonva(element), [element])
  const globalCompositeOperation = useMemo(
    () => getGlobalCompositeOperation(element.blendMode),
    [element.blendMode]
  )

  // Calculate line height with paragraph spacing
  const effectiveLineHeight = useMemo(() => {
    // If paragraph spacing is set, increase line height
    // This is a simple approximation - proper implementation would need custom text rendering
    if (textStyle.paragraphSpacing && textStyle.paragraphSpacing > 0) {
      return textStyle.lineHeight + (textStyle.paragraphSpacing / textStyle.fontSize) * 0.5
    }
    return textStyle.lineHeight
  }, [textStyle.lineHeight, textStyle.paragraphSpacing, textStyle.fontSize])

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

  return (
    <>
      <Text
        // Transform
        x={element.x + (textStyle.paragraphIndent || 0)}
        y={element.y}
        width={element.autoWidth ? undefined : element.width - (textStyle.paragraphIndent || 0)}
        height={element.autoHeight ? undefined : element.height}
        rotation={element.rotation}
        scaleX={element.scaleX}
        scaleY={element.scaleY}

        // Text content (processed)
        text={processedText}

        // Text styling
        fontFamily={textStyle.fontFamily}
        fontSize={textStyle.fontSize}
        fontStyle={textStyle.fontStyle}
        fontVariant={textStyle.fontWeight.toString()}
        align={textStyle.textAlign}
        verticalAlign={textStyle.verticalAlign}
        lineHeight={effectiveLineHeight}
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
