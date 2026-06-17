import { createContext } from 'react'
import type { ActionTarget, WebMindAction } from './actionRegistry'

export type ExecutionStatus = {
  action: WebMindAction
  status: 'pending' | 'done' | 'failed'
  detail?: string
}

export type WebMindActionContextValue = {
  highlightedTarget?: ActionTarget
  executePlan: (rawPlan: unknown) => Promise<ExecutionStatus[]>
  clearHighlight: () => void
}

export const WebMindActionContext = createContext<WebMindActionContextValue | null>(null)
