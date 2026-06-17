import { describe, expect, test } from 'bun:test'
import { appRoutes, getRoutePath } from './appRoutes'

describe('app routes', () => {
  test('declares the public page routes', () => {
    expect(appRoutes.map((route) => route.path)).toEqual(['/', '/blog', '/login'])
  })

  test('finds a path by route key', () => {
    expect(getRoutePath('home')).toBe('/')
    expect(getRoutePath('login')).toBe('/login')
    expect(getRoutePath('blog')).toBe('/blog')
  })
})
