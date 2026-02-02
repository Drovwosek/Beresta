import React from 'react'
import { Group, Rect, Line } from 'react-konva'
import type { LayoutGrid, UniformGrid, ColumnGrid, RowGrid, FrameElement } from '@/features/elements/types'

interface LayoutGridOverlayProps {
  frame: FrameElement
}

export function LayoutGridOverlay({ frame }: LayoutGridOverlayProps) {
  if (!frame.layoutGrids || frame.layoutGrids.length === 0) {
    return null
  }

  const visibleGrids = frame.layoutGrids.filter((g) => g.visible)

  return (
    <Group x={frame.x} y={frame.y} listening={false}>
      {visibleGrids.map((grid) => (
        <GridRenderer
          key={grid.id}
          grid={grid}
          frameWidth={frame.width}
          frameHeight={frame.height}
        />
      ))}
    </Group>
  )
}

interface GridRendererProps {
  grid: LayoutGrid
  frameWidth: number
  frameHeight: number
}

function GridRenderer({ grid, frameWidth, frameHeight }: GridRendererProps) {
  switch (grid.type) {
    case 'grid':
      return (
        <UniformGridRenderer
          grid={grid}
          frameWidth={frameWidth}
          frameHeight={frameHeight}
        />
      )
    case 'columns':
      return (
        <ColumnGridRenderer
          grid={grid}
          frameWidth={frameWidth}
          frameHeight={frameHeight}
        />
      )
    case 'rows':
      return (
        <RowGridRenderer
          grid={grid}
          frameWidth={frameWidth}
          frameHeight={frameHeight}
        />
      )
    default:
      return null
  }
}

interface UniformGridRendererProps {
  grid: UniformGrid
  frameWidth: number
  frameHeight: number
}

function UniformGridRenderer({ grid, frameWidth, frameHeight }: UniformGridRendererProps) {
  const lines: React.ReactNode[] = []
  const { size, color, opacity } = grid

  // Vertical lines
  for (let x = 0; x <= frameWidth; x += size) {
    lines.push(
      <Line
        key={`v-${x}`}
        points={[x, 0, x, frameHeight]}
        stroke={color}
        strokeWidth={1}
        opacity={opacity}
      />
    )
  }

  // Horizontal lines
  for (let y = 0; y <= frameHeight; y += size) {
    lines.push(
      <Line
        key={`h-${y}`}
        points={[0, y, frameWidth, y]}
        stroke={color}
        strokeWidth={1}
        opacity={opacity}
      />
    )
  }

  return <Group>{lines}</Group>
}

interface ColumnGridRendererProps {
  grid: ColumnGrid
  frameWidth: number
  frameHeight: number
}

function ColumnGridRenderer({ grid, frameWidth, frameHeight }: ColumnGridRendererProps) {
  const { count, width, gutter, margin, offset, color, opacity, alignment } = grid

  const columns: React.ReactNode[] = []

  // Calculate total width available for columns
  const availableWidth = frameWidth - margin * 2 - offset
  const totalGutter = gutter * (count - 1)

  // Calculate column width
  let colWidth: number
  if (width === 'auto') {
    colWidth = (availableWidth - totalGutter) / count
  } else {
    colWidth = width
  }

  // Calculate starting X position based on alignment
  let startX: number
  const totalColumnsWidth = colWidth * count + totalGutter
  switch (alignment) {
    case 'left':
      startX = margin + offset
      break
    case 'right':
      startX = frameWidth - margin - totalColumnsWidth
      break
    case 'center':
      startX = (frameWidth - totalColumnsWidth) / 2 + offset
      break
    case 'stretch':
    default:
      startX = margin + offset
      break
  }

  // Render columns
  for (let i = 0; i < count; i++) {
    const x = startX + i * (colWidth + gutter)
    columns.push(
      <Rect
        key={`col-${i}`}
        x={x}
        y={0}
        width={colWidth}
        height={frameHeight}
        fill={color}
        opacity={opacity}
      />
    )
  }

  return <Group>{columns}</Group>
}

interface RowGridRendererProps {
  grid: RowGrid
  frameWidth: number
  frameHeight: number
}

function RowGridRenderer({ grid, frameWidth, frameHeight }: RowGridRendererProps) {
  const { count, height, gutter, margin, offset, color, opacity, alignment } = grid

  const rows: React.ReactNode[] = []

  // Calculate total height available for rows
  const availableHeight = frameHeight - margin * 2 - offset
  const totalGutter = gutter * (count - 1)

  // Calculate row height
  let rowHeight: number
  if (height === 'auto') {
    rowHeight = (availableHeight - totalGutter) / count
  } else {
    rowHeight = height
  }

  // Calculate starting Y position based on alignment
  let startY: number
  const totalRowsHeight = rowHeight * count + totalGutter
  switch (alignment) {
    case 'top':
      startY = margin + offset
      break
    case 'bottom':
      startY = frameHeight - margin - totalRowsHeight
      break
    case 'center':
      startY = (frameHeight - totalRowsHeight) / 2 + offset
      break
    case 'stretch':
    default:
      startY = margin + offset
      break
  }

  // Render rows
  for (let i = 0; i < count; i++) {
    const y = startY + i * (rowHeight + gutter)
    rows.push(
      <Rect
        key={`row-${i}`}
        x={0}
        y={y}
        width={frameWidth}
        height={rowHeight}
        fill={color}
        opacity={opacity}
      />
    )
  }

  return <Group>{rows}</Group>
}
