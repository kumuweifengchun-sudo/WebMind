import { blogPosts } from '../data/blogPosts'

export type NavigateAction = {
  type: 'navigate'
  target: '/' | '/login' | '/blog'
}

export type HighlightAction = {
  type: 'highlightElement'
  target: ActionTarget
}

export type OpenBlogPreviewAction = {
  type: 'openBlogPreview'
  postId: string
}

export type OpenForgotPasswordModalAction = {
  type: 'openForgotPasswordModal'
}

export type FocusLoginAccountAction = {
  type: 'focusLoginAccount'
}

export type WebMindAction =
  | NavigateAction
  | HighlightAction
  | OpenBlogPreviewAction
  | OpenForgotPasswordModalAction
  | FocusLoginAccountAction

export type ActionPlan = {
  actions: WebMindAction[]
}

export const allowedRoutes = ['/', '/login', '/blog'] as const
export const registeredActionTargets = [
  'home-hero',
  'capability-understand-goals',
  'capability-controlled-actions',
  'capability-data-analysis',
  'login-card',
  'blog-toolbar',
  'blog-featured-post',
] as const

export type ActionTarget = (typeof registeredActionTargets)[number]

const actionTypes = new Set(['navigate', 'highlightElement', 'openBlogPreview', 'openForgotPasswordModal', 'focusLoginAccount'])
const routeSet = new Set<string>(allowedRoutes)
const targetSet = new Set<string>(registeredActionTargets)
const blogPostIds = new Set(blogPosts.map((post) => post.id))

export function normalizeActionPlan(rawPlan: unknown): ActionPlan {
  if (!rawPlan || typeof rawPlan !== 'object') {
    throw new Error('AI plan must be an object')
  }

  const actions = (rawPlan as { actions?: unknown }).actions
  if (!Array.isArray(actions)) {
    throw new Error('AI plan must include actions')
  }

  return { actions: actions.map(normalizeAction) }
}

export function normalizeAction(rawAction: unknown): WebMindAction {
  if (!rawAction || typeof rawAction !== 'object') {
    throw new Error('Action must be an object')
  }

  const action = rawAction as Record<string, unknown>
  const type = action.type
  if (typeof type !== 'string' || !actionTypes.has(type)) {
    throw new Error(`Unsupported action type: ${String(type)}`)
  }

  if (type === 'navigate') {
    const target = action.target
    if (typeof target !== 'string' || !routeSet.has(target)) {
      throw new Error(`Unsupported route: ${String(target)}`)
    }
    return { type, target: target as NavigateAction['target'] }
  }

  if (type === 'highlightElement') {
    const target = action.target
    if (typeof target !== 'string' || !targetSet.has(target)) {
      throw new Error(`Unsupported highlight target: ${String(target)}`)
    }
    return { type, target: target as ActionTarget }
  }

  if (type === 'openBlogPreview') {
    const postId = action.postId
    if (typeof postId !== 'string' || !blogPostIds.has(postId)) {
      throw new Error(`Unsupported blog post id: ${String(postId)}`)
    }
    return { type, postId }
  }

  return { type } as OpenForgotPasswordModalAction | FocusLoginAccountAction
}

export function buildActionExecutionQueue(actions: WebMindAction[]) {
  return actions.map((action) => ({ ...action }))
}
