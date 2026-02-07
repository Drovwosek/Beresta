import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

import type { EditorStore } from './slices'
import {
  // Initial states
  initialCoreState,
  initialElementsState,
  initialSelectionState,
  initialCanvasState,
  initialPathState,
  initialComponentsState,
  initialStylesState,
  initialPrototypeState,
  initialCommentsState,
  initialHistoryState,
  initialVariablesState,
  // Slice creators
  createCoreSlice,
  createElementsSlice,
  createSelectionSlice,
  createCanvasSlice,
  createAlignmentSlice,
  createFrameSlice,
  createBooleanSlice,
  createPathSlice,
  createMasksSlice,
  createComponentsSlice,
  createVariantsSlice,
  createLayoutSlice,
  createStylesSlice,
  createPrototypeSlice,
  createCommentsSlice,
  createHistorySlice,
  createVariablesSlice,
} from './slices'

// Re-export types
export type { EditorStore, EditorState, EditorActions } from './slices'

// ============================================
// INITIAL STATE
// ============================================

const initialState = {
  ...initialCoreState,
  ...initialElementsState,
  ...initialSelectionState,
  ...initialCanvasState,
  ...initialPathState,
  ...initialComponentsState,
  ...initialStylesState,
  ...initialPrototypeState,
  ...initialCommentsState,
  ...initialHistoryState,
  ...initialVariablesState,
}

// ============================================
// STORE
// ============================================

export const useEditorStore = create<EditorStore>()(
  subscribeWithSelector(
    immer((set, get, api) => ({
      ...initialState,
      ...createCoreSlice(set, get, api),
      ...createElementsSlice(set, get, api),
      ...createSelectionSlice(set, get, api),
      ...createCanvasSlice(set, get, api),
      ...createAlignmentSlice(set, get, api),
      ...createFrameSlice(set, get, api),
      ...createBooleanSlice(set, get, api),
      ...createPathSlice(set, get, api),
      ...createMasksSlice(set, get, api),
      ...createComponentsSlice(set, get, api),
      ...createVariantsSlice(set, get, api),
      ...createLayoutSlice(set, get, api),
      ...createStylesSlice(set, get, api),
      ...createPrototypeSlice(set, get, api),
      ...createCommentsSlice(set, get, api),
      ...createHistorySlice(set, get, api),
      ...createVariablesSlice(set, get, api),
    }))
  )
)

// ============================================
// SELECTORS
// ============================================

export const useElements = () => useEditorStore((state) => state.elements)
export const useSelectedIds = () => useEditorStore((state) => state.selectedIds)
export const useCurrentTool = () => useEditorStore((state) => state.currentTool)
export const useZoom = () => useEditorStore((state) => state.zoom)
export const usePrototypeMode = () => useEditorStore((state) => state.prototypeMode)
export const usePresentMode = () => useEditorStore((state) => state.presentMode)
export const useCommentMode = () => useEditorStore((state) => state.commentMode)
export const useShowComments = () => useEditorStore((state) => state.showComments)
export const useComments = () => useEditorStore((state) => state.comments)
