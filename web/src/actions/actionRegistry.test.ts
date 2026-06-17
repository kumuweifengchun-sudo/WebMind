import { describe, expect, test } from 'bun:test'
import {
  buildActionExecutionQueue,
  normalizeActionPlan,
  registeredActionTargets,
  type WebMindAction,
} from './actionRegistry'

describe('action registry', () => {
  test('accepts only registered routes and action types', () => {
    expect(normalizeActionPlan({ actions: [{ type: 'navigate', target: '/blog' }] })).toEqual({
      actions: [{ type: 'navigate', target: '/blog' }],
    })

    expect(() => normalizeActionPlan({ actions: [{ type: 'navigate', target: '/admin' }] })).toThrow()
    expect(() => normalizeActionPlan({ actions: [{ type: 'deleteEverything' }] })).toThrow()
  })

  test('accepts registered highlight targets only', () => {
    const target = registeredActionTargets[0]

    expect(normalizeActionPlan({ actions: [{ type: 'highlightElement', target }] })).toEqual({
      actions: [{ type: 'highlightElement', target }],
    })
    expect(() => normalizeActionPlan({ actions: [{ type: 'highlightElement', target: 'unknown' }] })).toThrow()
  })

  test('builds cross-page execution queue in order', () => {
    const actions: WebMindAction[] = [
      { type: 'navigate', target: '/blog' },
      { type: 'openBlogPreview', postId: 'intent-aware-navigation' },
    ]

    expect(buildActionExecutionQueue(actions)).toEqual(actions)
  })

  test('rejects an unknown blog post id', () => {
    expect(() => normalizeActionPlan({ actions: [{ type: 'openBlogPreview', postId: 'missing' }] })).toThrow()
  })
})
