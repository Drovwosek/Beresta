import { createContext, useContext } from 'react'
import type Konva from 'konva'

interface StageContextValue {
  stageRef: React.RefObject<Konva.Stage | null> | null
}

const StageContext = createContext<StageContextValue>({ stageRef: null })

export function StageProvider({
  children,
  stageRef,
}: {
  children: React.ReactNode
  stageRef: React.RefObject<Konva.Stage | null>
}) {
  return <StageContext.Provider value={{ stageRef }}>{children}</StageContext.Provider>
}

export function useStageRef() {
  const context = useContext(StageContext)
  if (!context.stageRef) {
    throw new Error('useStageRef must be used within StageProvider')
  }
  return context.stageRef
}
