export type BlogPost = {
  id: string
  title: string
  summary: string
  category: '产品思考' | '工程实践' | 'AI 安全' | '设计札记'
  tags: string[]
  publishedAt: string
  readMinutes: number
  featured?: boolean
}

export const blogPosts: BlogPost[] = [
  {
    id: 'intent-aware-navigation',
    title: '让网站理解意图，而不是只等待点击',
    summary:
      '从 Page Manifest 到 Action Registry，记录 WebMind 如何把复杂页面能力变成可解释的自然语言入口。',
    category: '产品思考',
    tags: ['Page Manifest', '导航', 'MVP'],
    publishedAt: '2026-06-16',
    readMinutes: 7,
    featured: true,
  },
  {
    id: 'controlled-actions',
    title: 'AI 页面操作为什么必须从白名单开始',
    summary:
      '自由点击 DOM 看起来聪明，却难以审计。第一阶段更需要低风险、可声明、可回放的动作边界。',
    category: 'AI 安全',
    tags: ['Action Registry', '审计', '权限'],
    publishedAt: '2026-06-13',
    readMinutes: 6,
  },
  {
    id: 'dataset-first-analysis',
    title: '把当前列表交给 Dataset，而不是交给 DOM',
    summary:
      '数据分析能力要建立在受控结构上，字段、筛选条件、聚合方式都应由系统显式声明。',
    category: '工程实践',
    tags: ['Dataset API', 'Chart Spec', '数据分析'],
    publishedAt: '2026-06-11',
    readMinutes: 8,
  },
  {
    id: 'demo-dashboard-rhythm',
    title: 'Demo Dashboard 的信息节奏',
    summary:
      '一个好的演示页不需要堆满功能，它需要让用户快速看见导航、筛选、分析和总结的闭环。',
    category: '设计札记',
    tags: ['Dashboard', 'Demo', 'UI'],
    publishedAt: '2026-06-08',
    readMinutes: 5,
  },
  {
    id: 'phase-one-boundary',
    title: '第一阶段边界：先做会理解的网站',
    summary:
      '删除、审批、支付和跨系统自动化都不该过早进入 Demo，WebMind 的可信度来自边界清晰。',
    category: '产品思考',
    tags: ['Phase 1', '安全边界', '路线图'],
    publishedAt: '2026-06-05',
    readMinutes: 4,
  },
  {
    id: 'chart-spec-contract',
    title: 'Chart Spec 是 AI 和前端之间的合约',
    summary:
      '让 AI 输出受控图表配置，前端负责固定渲染，这比直接生成可执行代码更稳定也更安全。',
    category: '工程实践',
    tags: ['Chart Spec', '可视化', '合约'],
    publishedAt: '2026-06-02',
    readMinutes: 6,
  },
]
