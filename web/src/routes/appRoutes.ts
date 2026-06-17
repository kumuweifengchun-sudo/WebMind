export type AppRouteKey = 'home' | 'login' | 'blog'

export type AppRoute = {
  key: AppRouteKey
  label: string
  path: string
}

export const appRoutes: AppRoute[] = [
  { key: 'home', label: '首页', path: '/' },
  { key: 'blog', label: '个人博客', path: '/blog' },
  { key: 'login', label: '登录', path: '/login' },
]

export function getRoutePath(key: AppRouteKey) {
  return appRoutes.find((route) => route.key === key)?.path
}
