import { useState } from 'react'
import { useEditorStore } from '@/stores'
import type {
  TriggerType,
  ActionType,
  TransitionType,
  TransitionDirection,
  EasingType,
  TriggerConfig,
  Action,
  NavigateToAction,
  Interaction,
} from '@/features/elements/types'
import {
  Play,
  Plus,
  Trash2,
  ArrowRight,
  MousePointer,
  Clock,
  Link,
  Layers,
  ChevronDown,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const TRIGGER_OPTIONS: { value: TriggerType; label: string }[] = [
  { value: 'on-click', label: 'On Click' },
  { value: 'on-hover', label: 'On Hover' },
  { value: 'on-press', label: 'On Press' },
  { value: 'on-drag', label: 'On Drag' },
  { value: 'mouse-enter', label: 'Mouse Enter' },
  { value: 'mouse-leave', label: 'Mouse Leave' },
  { value: 'after-delay', label: 'After Delay' },
]

const ACTION_OPTIONS: { value: ActionType; label: string }[] = [
  { value: 'navigate-to', label: 'Navigate To' },
  { value: 'back', label: 'Back' },
  { value: 'open-link', label: 'Open Link' },
  { value: 'scroll-to', label: 'Scroll To' },
  { value: 'open-overlay', label: 'Open Overlay' },
  { value: 'close-overlay', label: 'Close Overlay' },
]

const TRANSITION_OPTIONS: { value: TransitionType; label: string }[] = [
  { value: 'instant', label: 'Instant' },
  { value: 'dissolve', label: 'Dissolve' },
  { value: 'smart-animate', label: 'Smart Animate' },
  { value: 'move-in', label: 'Move In' },
  { value: 'move-out', label: 'Move Out' },
  { value: 'push', label: 'Push' },
  { value: 'slide-in', label: 'Slide In' },
  { value: 'slide-out', label: 'Slide Out' },
]

const DIRECTION_OPTIONS: { value: TransitionDirection; label: string }[] = [
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
  { value: 'top', label: 'Top' },
  { value: 'bottom', label: 'Bottom' },
]

const EASING_OPTIONS: { value: EasingType; label: string }[] = [
  { value: 'linear', label: 'Linear' },
  { value: 'ease-in', label: 'Ease In' },
  { value: 'ease-out', label: 'Ease Out' },
  { value: 'ease-in-out', label: 'Ease In Out' },
]

export function PrototypePanel() {
  const selectedIds = useEditorStore((s) => s.selectedIds)
  const elements = useEditorStore((s) => s.elements)
  const addPrototypeConnection = useEditorStore((s) => s.addPrototypeConnection)
  const addInteraction = useEditorStore((s) => s.addInteraction)
  const removeInteraction = useEditorStore((s) => s.removeInteraction)
  const updateInteraction = useEditorStore((s) => s.updateInteraction)
  const getConnectionsForElement = useEditorStore((s) => s.getConnectionsForElement)
  const getFrames = useEditorStore((s) => s.getFrames)
  const startPresentation = useEditorStore((s) => s.startPresentation)

  const selectedElement = selectedIds.length === 1 ? elements[selectedIds[0]] : null
  const connections = selectedElement ? getConnectionsForElement(selectedElement.id) : []
  const frames = getFrames()

  const handleAddInteraction = () => {
    if (!selectedElement) return

    // Create connection if doesn't exist
    let connectionId: string
    if (connections.length === 0) {
      connectionId = addPrototypeConnection(selectedElement.id)
    } else {
      connectionId = connections[0].id
    }

    // Add default interaction
    const defaultTrigger: TriggerConfig = { type: 'on-click' }
    const defaultAction: NavigateToAction = {
      type: 'navigate-to',
      destinationId: frames[0]?.id || '',
      transition: 'dissolve',
      animation: {
        duration: 300,
        easing: 'ease-out',
      },
    }

    addInteraction(connectionId, defaultTrigger, defaultAction)
  }

  const handleStartPresentation = () => {
    const startFrame = selectedElement?.type === 'frame' ? selectedElement.id : undefined
    startPresentation(startFrame)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-neutral-200">
        <h3 className="font-medium text-sm">Prototype</h3>
        <button
          onClick={handleStartPresentation}
          className="flex items-center gap-1 px-2 py-1 text-xs rounded bg-blue-500 hover:bg-blue-600 text-white transition-colors"
          title="Present (P)"
        >
          <Play size={12} />
          Present
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3">
        {!selectedElement ? (
          <div className="text-center text-xs text-neutral-400 py-8">
            Select an element to add interactions
          </div>
        ) : (
          <div className="space-y-4">
            {/* Selected Element Info */}
            <div className="p-2 bg-neutral-50 rounded text-xs">
              <span className="text-neutral-500">Selected: </span>
              <span className="font-medium">{selectedElement.name}</span>
            </div>

            {/* Interactions List */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-medium text-neutral-600">Interactions</h4>
                <button
                  onClick={handleAddInteraction}
                  className="flex items-center gap-1 px-2 py-1 text-xs rounded bg-neutral-100 hover:bg-neutral-200 transition-colors"
                >
                  <Plus size={12} />
                  Add
                </button>
              </div>

              {connections.length === 0 || connections[0].interactions.length === 0 ? (
                <div className="text-center text-xs text-neutral-400 py-4 border border-dashed border-neutral-200 rounded">
                  No interactions yet
                </div>
              ) : (
                <div className="space-y-2">
                  {connections.map((connection) =>
                    connection.interactions.map((interaction) => (
                      <InteractionEditor
                        key={interaction.id}
                        connectionId={connection.id}
                        interaction={interaction}
                        frames={frames}
                        onUpdate={(updates) =>
                          updateInteraction(connection.id, interaction.id, updates)
                        }
                        onRemove={() => removeInteraction(connection.id, interaction.id)}
                      />
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Frame list for navigation targets */}
            {frames.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-medium text-neutral-600">Available Frames</h4>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {frames.map((frame) => (
                    <div
                      key={frame.id}
                      className="flex items-center gap-2 p-2 text-xs bg-neutral-50 rounded"
                    >
                      <Layers size={12} className="text-neutral-400" />
                      <span className="truncate">{frame.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

interface InteractionEditorProps {
  connectionId: string
  interaction: Interaction
  frames: any[]
  onUpdate: (updates: Partial<Interaction>) => void
  onRemove: () => void
}

function InteractionEditor({
  connectionId: _connectionId,
  interaction,
  frames,
  onUpdate,
  onRemove,
}: InteractionEditorProps) {
  const [expanded, setExpanded] = useState(true)

  const trigger = interaction.trigger
  const action = interaction.action

  const updateTrigger = (updates: Partial<TriggerConfig>) => {
    onUpdate({ trigger: { ...trigger, ...updates } })
  }

  const updateAction = (updates: Partial<Action>) => {
    onUpdate({ action: { ...action, ...updates } as Action })
  }

  const needsDirection = ['move-in', 'move-out', 'push', 'slide-in', 'slide-out'].includes(
    (action as NavigateToAction).transition || ''
  )

  return (
    <div className="border border-neutral-200 rounded overflow-hidden">
      {/* Header */}
      <div
        className="flex items-center justify-between p-2 bg-neutral-50 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2 text-xs">
          <MousePointer size={12} className="text-blue-500" />
          <span>{TRIGGER_OPTIONS.find((t) => t.value === trigger.type)?.label || trigger.type}</span>
          <ArrowRight size={10} className="text-neutral-400" />
          <span className="text-neutral-600">
            {ACTION_OPTIONS.find((a) => a.value === action.type)?.label || action.type}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation()
              onRemove()
            }}
            className="p-1 hover:bg-red-100 rounded text-red-500"
          >
            <Trash2 size={12} />
          </button>
          <ChevronDown
            size={14}
            className={cn('text-neutral-400 transition-transform', expanded && 'rotate-180')}
          />
        </div>
      </div>

      {/* Content */}
      {expanded && (
        <div className="p-3 space-y-3">
          {/* Trigger */}
          <div className="space-y-1">
            <label className="text-xs text-neutral-500">Trigger</label>
            <select
              value={trigger.type}
              onChange={(e) => updateTrigger({ type: e.target.value as TriggerType })}
              className="w-full px-2 py-1 text-xs border border-neutral-200 rounded"
            >
              {TRIGGER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            {trigger.type === 'after-delay' && (
              <div className="flex items-center gap-2 mt-2">
                <Clock size={12} className="text-neutral-400" />
                <input
                  type="number"
                  value={trigger.delay || 1000}
                  onChange={(e) => updateTrigger({ delay: parseInt(e.target.value) || 1000 })}
                  className="w-20 px-2 py-1 text-xs border border-neutral-200 rounded"
                  min={0}
                  max={10000}
                />
                <span className="text-xs text-neutral-400">ms</span>
              </div>
            )}
          </div>

          {/* Action */}
          <div className="space-y-1">
            <label className="text-xs text-neutral-500">Action</label>
            <select
              value={action.type}
              onChange={(e) => {
                const newType = e.target.value as ActionType
                if (newType === 'navigate-to') {
                  updateAction({
                    type: 'navigate-to',
                    destinationId: frames[0]?.id || '',
                    transition: 'dissolve',
                    animation: { duration: 300, easing: 'ease-out' },
                  } as NavigateToAction)
                } else if (newType === 'back') {
                  updateAction({
                    type: 'back',
                    transition: 'dissolve',
                    animation: { duration: 300, easing: 'ease-out' },
                  })
                } else if (newType === 'open-link') {
                  updateAction({
                    type: 'open-link',
                    url: 'https://',
                    openInNewTab: true,
                  })
                }
              }}
              className="w-full px-2 py-1 text-xs border border-neutral-200 rounded"
            >
              {ACTION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Navigate To - Destination */}
          {action.type === 'navigate-to' && (
            <div className="space-y-1">
              <label className="text-xs text-neutral-500">Destination</label>
              <select
                value={(action as NavigateToAction).destinationId}
                onChange={(e) => updateAction({ destinationId: e.target.value })}
                className="w-full px-2 py-1 text-xs border border-neutral-200 rounded"
              >
                {frames.length === 0 ? (
                  <option value="">No frames available</option>
                ) : (
                  frames.map((frame) => (
                    <option key={frame.id} value={frame.id}>
                      {frame.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          )}

          {/* Open Link - URL */}
          {action.type === 'open-link' && (
            <div className="space-y-1">
              <label className="text-xs text-neutral-500">URL</label>
              <div className="flex items-center gap-2">
                <Link size={12} className="text-neutral-400" />
                <input
                  type="url"
                  value={(action as any).url || ''}
                  onChange={(e) => updateAction({ url: e.target.value })}
                  placeholder="https://..."
                  className="flex-1 px-2 py-1 text-xs border border-neutral-200 rounded"
                />
              </div>
              <label className="flex items-center gap-2 text-xs mt-1">
                <input
                  type="checkbox"
                  checked={(action as any).openInNewTab || false}
                  onChange={(e) => updateAction({ openInNewTab: e.target.checked })}
                />
                Open in new tab
              </label>
            </div>
          )}

          {/* Transition (for navigate actions) */}
          {(action.type === 'navigate-to' || action.type === 'back' || action.type === 'open-overlay') && (
            <>
              <div className="space-y-1">
                <label className="text-xs text-neutral-500">Transition</label>
                <select
                  value={(action as NavigateToAction).transition}
                  onChange={(e) => updateAction({ transition: e.target.value as TransitionType })}
                  className="w-full px-2 py-1 text-xs border border-neutral-200 rounded"
                >
                  {TRANSITION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Direction */}
              {needsDirection && (
                <div className="space-y-1">
                  <label className="text-xs text-neutral-500">Direction</label>
                  <select
                    value={(action as NavigateToAction).direction || 'right'}
                    onChange={(e) =>
                      updateAction({ direction: e.target.value as TransitionDirection })
                    }
                    className="w-full px-2 py-1 text-xs border border-neutral-200 rounded"
                  >
                    {DIRECTION_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Animation Settings */}
              {(action as NavigateToAction).transition !== 'instant' && (
                <div className="space-y-2">
                  <div className="space-y-1">
                    <label className="text-xs text-neutral-500">Duration</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={(action as NavigateToAction).animation?.duration || 300}
                        onChange={(e) =>
                          updateAction({
                            animation: {
                              ...((action as NavigateToAction).animation || { easing: 'ease-out' }),
                              duration: parseInt(e.target.value) || 300,
                            },
                          })
                        }
                        className="w-20 px-2 py-1 text-xs border border-neutral-200 rounded"
                        min={0}
                        max={10000}
                      />
                      <span className="text-xs text-neutral-400">ms</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-neutral-500">Easing</label>
                    <select
                      value={(action as NavigateToAction).animation?.easing || 'ease-out'}
                      onChange={(e) =>
                        updateAction({
                          animation: {
                            ...((action as NavigateToAction).animation || { duration: 300 }),
                            easing: e.target.value as EasingType,
                          },
                        })
                      }
                      className="w-full px-2 py-1 text-xs border border-neutral-200 rounded"
                    >
                      {EASING_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
