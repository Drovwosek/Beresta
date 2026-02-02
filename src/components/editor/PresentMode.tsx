import { useEffect, useCallback, useState, useRef } from 'react'
import { Stage, Layer, Rect, Group } from 'react-konva'
import type Konva from 'konva'
import { useEditorStore } from '@/stores'
import { ElementRenderer } from '@/features/elements/renderers/ElementRenderer'
import type {
  NavigateToAction,
  OpenLinkAction,
  OpenOverlayAction,
  TransitionType,
  TransitionDirection,
} from '@/features/elements/types'
import { X, ChevronLeft, Eye } from 'lucide-react'

interface PresentModeProps {
  onClose: () => void
}

export function PresentMode({ onClose }: PresentModeProps) {
  const stageRef = useRef<Konva.Stage>(null)
  const [containerSize, setContainerSize] = useState({ width: 1920, height: 1080 })
  const [_transition, setTransition] = useState<{
    active: boolean
    type: TransitionType
    direction?: TransitionDirection
    progress: number
    fromFrameId: string | null
    toFrameId: string
  } | null>(null)
  const [showHotspots, setShowHotspots] = useState(true)

  // Store
  const elements = useEditorStore((s) => s.elements)
  const presentSettings = useEditorStore((s) => s.presentSettings)
  const navigationHistory = useEditorStore((s) => s.navigationHistory)
  const currentOverlayId = useEditorStore((s) => s.currentOverlayId)
  const prototypeConnections = useEditorStore((s) => s.prototypeConnections)
  const navigateToFrame = useEditorStore((s) => s.navigateToFrame)
  const navigateBack = useEditorStore((s) => s.navigateBack)
  const openOverlay = useEditorStore((s) => s.openOverlay)
  const closeOverlay = useEditorStore((s) => s.closeOverlay)

  // Get current frame ID
  const currentFrameId = navigationHistory[navigationHistory.length - 1] || presentSettings?.startingFrameId

  // Get current frame element
  const currentFrame = currentFrameId ? elements[currentFrameId] : null

  // Get overlay frame element
  const overlayFrame = currentOverlayId ? elements[currentOverlayId] : null

  // Get frame children
  const getFrameChildren = useCallback((frameId: string) => {
    return Object.values(elements)
      .filter((el) => el.parentId === frameId)
      .sort((a, b) => a.order - b.order)
  }, [elements])

  // Handle container resize
  useEffect(() => {
    const updateSize = () => {
      setContainerSize({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }
    updateSize()
    window.addEventListener('resize', updateSize)
    return () => window.removeEventListener('resize', updateSize)
  }, [])

  // Calculate zoom to fit frame in viewport
  const calculateZoom = useCallback((frameWidth: number, frameHeight: number) => {
    const padding = 40
    const availableWidth = containerSize.width - padding * 2
    const availableHeight = containerSize.height - padding * 2 - 60 // Account for header

    const scaleX = availableWidth / frameWidth
    const scaleY = availableHeight / frameHeight

    return Math.min(scaleX, scaleY, 1)
  }, [containerSize])

  // Get interactions for an element
  const getInteractionsForElement = useCallback((elementId: string) => {
    const connections = Object.values(prototypeConnections).filter(
      (conn) => conn.sourceId === elementId
    )
    return connections.flatMap((conn) => conn.interactions)
  }, [prototypeConnections])

  // Handle interaction trigger
  const handleInteraction = useCallback((elementId: string, triggerType: string) => {
    const interactions = getInteractionsForElement(elementId)
    const matchingInteraction = interactions.find(
      (i) => i.trigger.type === triggerType || i.trigger.type.replace('on-', '') === triggerType
    )

    if (!matchingInteraction) return

    const action = matchingInteraction.action

    switch (action.type) {
      case 'navigate-to': {
        const navAction = action as NavigateToAction
        if (navAction.destinationId) {
          // Start transition animation
          setTransition({
            active: true,
            type: navAction.transition,
            direction: navAction.direction,
            progress: 0,
            fromFrameId: currentFrameId || null,
            toFrameId: navAction.destinationId,
          })

          // Animate transition
          const duration = navAction.animation?.duration || 300
          const startTime = Date.now()

          const animate = () => {
            const elapsed = Date.now() - startTime
            const progress = Math.min(elapsed / duration, 1)

            setTransition((prev) => prev ? { ...prev, progress } : null)

            if (progress < 1) {
              requestAnimationFrame(animate)
            } else {
              navigateToFrame(navAction.destinationId)
              setTransition(null)
            }
          }

          requestAnimationFrame(animate)
        }
        break
      }

      case 'back': {
        if (navigationHistory.length > 1) {
          navigateBack()
        }
        break
      }

      case 'open-link': {
        const linkAction = action as OpenLinkAction
        if (linkAction.url) {
          if (linkAction.openInNewTab) {
            window.open(linkAction.url, '_blank')
          } else {
            window.location.href = linkAction.url
          }
        }
        break
      }

      case 'open-overlay': {
        const overlayAction = action as OpenOverlayAction
        if (overlayAction.overlayId) {
          openOverlay(overlayAction.overlayId)
        }
        break
      }

      case 'close-overlay': {
        closeOverlay()
        break
      }
    }
  }, [
    getInteractionsForElement,
    currentFrameId,
    navigationHistory.length,
    navigateToFrame,
    navigateBack,
    openOverlay,
    closeOverlay,
  ])

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (currentOverlayId) {
          closeOverlay()
        } else {
          onClose()
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'Backspace') {
        if (navigationHistory.length > 1) {
          navigateBack()
        }
      } else if (e.key === 'h') {
        setShowHotspots((prev) => !prev)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, currentOverlayId, closeOverlay, navigationHistory.length, navigateBack])

  if (!currentFrame) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
        <div className="text-white text-center">
          <p className="text-xl">Нет доступных фреймов</p>
          <button
            onClick={onClose}
            className="mt-4 px-4 py-2 bg-white/10 hover:bg-white/20 rounded transition-colors"
          >
            Закрыть
          </button>
        </div>
      </div>
    )
  }

  const zoom = calculateZoom(currentFrame.width, currentFrame.height)
  const frameChildren = getFrameChildren(currentFrame.id)
  const overlayChildren = overlayFrame ? getFrameChildren(overlayFrame.id) : []

  // Calculate frame position to center it
  const frameX = (containerSize.width - currentFrame.width * zoom) / 2
  const frameY = 60 + (containerSize.height - 60 - currentFrame.height * zoom) / 2

  return (
    <div
      className="fixed inset-0 z-50"
      style={{ backgroundColor: presentSettings?.backgroundColor || '#1a1a1a' }}
    >
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 h-12 flex items-center justify-between px-4 bg-black/50 z-10">
        <div className="flex items-center gap-4">
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded text-white transition-colors"
            title="Закрыть (Escape)"
          >
            <X size={20} />
          </button>

          {navigationHistory.length > 1 && (
            <button
              onClick={navigateBack}
              className="p-2 hover:bg-white/10 rounded text-white transition-colors"
              title="Назад (Backspace)"
            >
              <ChevronLeft size={20} />
            </button>
          )}

          <span className="text-white/70 text-sm">
            {currentFrame.name}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowHotspots(!showHotspots)}
            className={`p-2 rounded transition-colors ${
              showHotspots
                ? 'bg-blue-500/30 text-blue-400'
                : 'hover:bg-white/10 text-white/70'
            }`}
            title="Показать интерактивные области (H)"
          >
            <Eye size={18} />
          </button>
        </div>
      </div>

      {/* Stage */}
      <Stage
        ref={stageRef}
        width={containerSize.width}
        height={containerSize.height}
      >
        <Layer x={frameX} y={frameY} scaleX={zoom} scaleY={zoom}>
          {/* Frame background */}
          <Rect
            x={0}
            y={0}
            width={currentFrame.width}
            height={currentFrame.height}
            fill={currentFrame.fills?.[0]?.type === 'solid' ? currentFrame.fills[0].color : '#FFFFFF'}
            shadowColor="#000000"
            shadowBlur={20}
            shadowOffsetX={0}
            shadowOffsetY={10}
            shadowOpacity={0.3}
          />

          {/* Frame content */}
          <Group
            clipFunc={(ctx) => {
              ctx.rect(0, 0, currentFrame.width, currentFrame.height)
            }}
          >
            {frameChildren.map((child) => (
              <InteractiveElement
                key={child.id}
                element={child}
                onInteraction={handleInteraction}
                showHotspot={showHotspots && getInteractionsForElement(child.id).length > 0}
              />
            ))}
          </Group>

          {/* Overlay */}
          {overlayFrame && (
            <>
              {/* Overlay backdrop */}
              <Rect
                x={-frameX / zoom}
                y={-frameY / zoom}
                width={containerSize.width / zoom}
                height={containerSize.height / zoom}
                fill="rgba(0,0,0,0.5)"
                onClick={closeOverlay}
              />

              {/* Overlay frame */}
              <Group
                x={(currentFrame.width - overlayFrame.width) / 2}
                y={(currentFrame.height - overlayFrame.height) / 2}
              >
                <Rect
                  x={0}
                  y={0}
                  width={overlayFrame.width}
                  height={overlayFrame.height}
                  fill={overlayFrame.fills?.[0]?.type === 'solid' ? overlayFrame.fills[0].color : '#FFFFFF'}
                  cornerRadius={8}
                  shadowColor="#000000"
                  shadowBlur={30}
                  shadowOffsetX={0}
                  shadowOffsetY={10}
                  shadowOpacity={0.5}
                />

                <Group
                  clipFunc={(ctx) => {
                    ctx.rect(0, 0, overlayFrame.width, overlayFrame.height)
                  }}
                >
                  {overlayChildren.map((child) => (
                    <InteractiveElement
                      key={child.id}
                      element={child}
                      onInteraction={handleInteraction}
                      showHotspot={showHotspots && getInteractionsForElement(child.id).length > 0}
                    />
                  ))}
                </Group>
              </Group>
            </>
          )}
        </Layer>
      </Stage>

      {/* Hotspot hint */}
      {showHotspots && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1 bg-blue-500/80 text-white text-xs rounded-full">
          Синие области — интерактивные
        </div>
      )}
    </div>
  )
}

interface InteractiveElementProps {
  element: any
  onInteraction: (elementId: string, triggerType: string) => void
  showHotspot: boolean
}

function InteractiveElement({ element, onInteraction, showHotspot }: InteractiveElementProps) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <Group>
      <ElementRenderer element={element} isSelected={false} />

      {/* Hotspot overlay */}
      {showHotspot && (
        <Rect
          x={element.x}
          y={element.y}
          width={element.width}
          height={element.height}
          fill={isHovered ? 'rgba(59, 130, 246, 0.4)' : 'rgba(59, 130, 246, 0.2)'}
          stroke="#3B82F6"
          strokeWidth={2}
          dash={[4, 4]}
          cornerRadius={4}
          onClick={() => onInteraction(element.id, 'click')}
          onTap={() => onInteraction(element.id, 'click')}
          onMouseEnter={() => {
            setIsHovered(true)
            onInteraction(element.id, 'hover')
          }}
          onMouseLeave={() => {
            setIsHovered(false)
            onInteraction(element.id, 'mouse-leave')
          }}
          onMouseDown={() => onInteraction(element.id, 'press')}
        />
      )}

      {/* Invisible interaction layer for elements without visible hotspot */}
      {!showHotspot && (
        <Rect
          x={element.x}
          y={element.y}
          width={element.width}
          height={element.height}
          fill="transparent"
          onClick={() => onInteraction(element.id, 'click')}
          onTap={() => onInteraction(element.id, 'click')}
          onMouseEnter={() => onInteraction(element.id, 'hover')}
          onMouseLeave={() => onInteraction(element.id, 'mouse-leave')}
          onMouseDown={() => onInteraction(element.id, 'press')}
        />
      )}
    </Group>
  )
}

/**
 * Present Mode Wrapper that checks for present mode state
 */
export function PresentModeWrapper() {
  const presentMode = useEditorStore((s) => s.presentMode)
  const stopPresentation = useEditorStore((s) => s.stopPresentation)

  if (!presentMode) return null

  return <PresentMode onClose={stopPresentation} />
}
