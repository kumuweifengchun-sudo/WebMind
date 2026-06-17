import type { WebMindAction } from './actionRegistry'

type ActionHandler = (action: WebMindAction) => void

const handlers = new Map<WebMindAction['type'], Set<ActionHandler>>()

export function subscribeAction(type: WebMindAction['type'], handler: ActionHandler) {
  const typeHandlers = handlers.get(type) ?? new Set<ActionHandler>()
  typeHandlers.add(handler)
  handlers.set(type, typeHandlers)

  return () => {
    typeHandlers.delete(handler)
    if (typeHandlers.size === 0) {
      handlers.delete(type)
    }
  }
}

export function emitAction(action: WebMindAction) {
  const typeHandlers = handlers.get(action.type)
  if (!typeHandlers || typeHandlers.size === 0) {
    return false
  }

  typeHandlers.forEach((handler) => handler(action))
  return true
}
