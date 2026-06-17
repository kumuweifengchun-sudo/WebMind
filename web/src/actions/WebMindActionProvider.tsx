import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { message } from 'antd'
import { buildActionExecutionQueue, normalizeActionPlan, type ActionTarget } from './actionRegistry'
import { emitAction } from './actionBus'
import { WebMindActionContext, type ExecutionStatus } from './webMindActionContext'

type WebMindActionProviderProps = {
  children: ReactNode
}

function waitForPageMount() {
  return new Promise((resolve) => window.setTimeout(resolve, 220))
}

export function WebMindActionProvider({ children }: WebMindActionProviderProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const [highlightedTarget, setHighlightedTarget] = useState<ActionTarget>()

  const executePlan = useCallback(async (rawPlan: unknown) => {
    const plan = normalizeActionPlan(rawPlan)
    const queue = buildActionExecutionQueue(plan.actions)
    const statuses: ExecutionStatus[] = []
    let currentPath = location.pathname

    for (const action of queue) {
      const status: ExecutionStatus = { action, status: 'pending' }
      statuses.push(status)

      if (action.type === 'navigate') {
        if (currentPath !== action.target) {
          navigate(action.target)
          currentPath = action.target
          await waitForPageMount()
        }
        status.status = 'done'
        continue
      }

      if (action.type === 'highlightElement') {
        setHighlightedTarget(action.target)
        window.setTimeout(() => setHighlightedTarget((target) => (target === action.target ? undefined : target)), 2600)
        status.status = 'done'
        continue
      }

      const handled = emitAction(action)
      if (!handled) {
        status.status = 'failed'
        status.detail = '当前页面没有注册该动作处理器'
        message.warning(status.detail)
        continue
      }

      status.status = 'done'
    }

    return statuses
  }, [location.pathname, navigate])

  const value = useMemo(
    () => ({
      highlightedTarget,
      executePlan,
      clearHighlight: () => setHighlightedTarget(undefined),
    }),
    [executePlan, highlightedTarget],
  )

  return <WebMindActionContext.Provider value={value}>{children}</WebMindActionContext.Provider>
}
