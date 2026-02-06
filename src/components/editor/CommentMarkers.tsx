import { useMemo, useCallback } from 'react'
import { Circle, Group, Text, Rect } from 'react-konva'
import { useEditorStore } from '@/stores'
import type { Comment } from '@/features/elements/types'

interface CommentMarkersProps {
  zoom: number
}

export function CommentMarkers({ zoom }: CommentMarkersProps) {
  const comments = useEditorStore((s) => s.comments)
  const showComments = useEditorStore((s) => s.showComments)
  const selectedCommentId = useEditorStore((s) => s.selectedCommentId)
  const selectComment = useEditorStore((s) => s.selectComment)

  const commentsList = useMemo(() => Object.values(comments), [comments])

  if (!showComments || commentsList.length === 0) return null

  return (
    <Group>
      {commentsList.map((comment, index) => (
        <CommentMarker
          key={comment.id}
          comment={comment}
          index={index + 1}
          zoom={zoom}
          isSelected={selectedCommentId === comment.id}
          onSelect={() => selectComment(comment.id)}
        />
      ))}
    </Group>
  )
}

interface CommentMarkerProps {
  comment: Comment
  index: number
  zoom: number
  isSelected: boolean
  onSelect: () => void
}

function CommentMarker({ comment, index, zoom, isSelected, onSelect }: CommentMarkerProps) {
  const handleClick = useCallback(
    (e: any) => {
      e.cancelBubble = true
      onSelect()
    },
    [onSelect]
  )

  // Scale marker size based on zoom to keep it visually consistent
  const markerSize = 24 / zoom
  const fontSize = 12 / zoom
  const strokeWidth = 2 / zoom

  // Color based on state
  const fillColor = comment.resolved
    ? '#10B981'  // Green for resolved
    : isSelected
      ? '#3B82F6'  // Blue for selected
      : '#F59E0B'  // Orange for unresolved

  const textColor = '#FFFFFF'

  return (
    <Group
      x={comment.x}
      y={comment.y}
      onClick={handleClick}
      onTap={handleClick}
    >
      {/* Background circle */}
      <Circle
        radius={markerSize / 2}
        fill={fillColor}
        stroke={isSelected ? '#1D4ED8' : 'transparent'}
        strokeWidth={strokeWidth}
        shadowColor="rgba(0,0,0,0.3)"
        shadowBlur={4 / zoom}
        shadowOffsetX={1 / zoom}
        shadowOffsetY={2 / zoom}
      />

      {/* Comment number */}
      <Text
        text={String(index)}
        x={-markerSize / 2}
        y={-fontSize / 2}
        width={markerSize}
        height={fontSize}
        fontSize={fontSize}
        fontFamily="Inter, sans-serif"
        fontStyle="bold"
        fill={textColor}
        align="center"
        verticalAlign="middle"
      />

      {/* Tooltip on hover (preview of comment) */}
      {isSelected && comment.content && (
        <Group x={markerSize / 2 + 8 / zoom} y={-markerSize / 2}>
          <Rect
            width={Math.min(200 / zoom, comment.content.length * 7 / zoom + 16 / zoom)}
            height={24 / zoom}
            fill="rgba(0,0,0,0.8)"
            cornerRadius={4 / zoom}
          />
          <Text
            x={8 / zoom}
            y={4 / zoom}
            text={comment.content.length > 30 ? comment.content.slice(0, 30) + '...' : comment.content}
            fontSize={10 / zoom}
            fontFamily="Inter, sans-serif"
            fill="#FFFFFF"
          />
        </Group>
      )}
    </Group>
  )
}
