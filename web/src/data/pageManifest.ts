import { allowedRoutes, registeredActionTargets, type WebMindAction } from '../actions/actionRegistry'

export type PageManifest = {
  path: (typeof allowedRoutes)[number]
  title: string
  description: string
  actions: WebMindAction['type'][]
  targets: string[]
}

export const pageManifests: PageManifest[] = [
  {
    path: '/',
    title: 'WebMind 首页',
    description: '展示产品定位、能力卡片、API 健康检查状态和页面入口。',
    actions: ['navigate', 'highlightElement'],
    targets: ['home-hero', 'capability-understand-goals', 'capability-controlled-actions', 'capability-data-analysis'],
  },
  {
    path: '/login',
    title: '登录页',
    description: '静态账号密码校验、忘记密码弹窗、账号输入框聚焦。',
    actions: ['navigate', 'highlightElement', 'openForgotPasswordModal', 'focusLoginAccount'],
    targets: ['login-card'],
  },
  {
    path: '/blog',
    title: '个人博客',
    description: '文章搜索、筛选、分页和预览抽屉。',
    actions: ['navigate', 'highlightElement', 'openBlogPreview'],
    targets: ['blog-toolbar', 'blog-featured-post'],
  },
]

export const pageManifestPayload = {
  pages: pageManifests,
  registeredTargets: registeredActionTargets,
}
