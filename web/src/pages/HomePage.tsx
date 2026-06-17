import { useEffect, useState } from 'react'
import { Button, Card, Col, Row, Space, Statistic, Typography } from 'antd'
import {
  ApiOutlined,
  BarChartOutlined,
  CheckCircleOutlined,
  ExperimentOutlined,
  LoginOutlined,
  ReadOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons'
import { Link } from 'react-router-dom'
import { useWebMindActions } from '../actions/useWebMindActions'

type HealthState =
  | { status: 'checking' }
  | { status: 'ready'; service: string }
  | { status: 'unavailable'; message: string }

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000'

const capabilities = [
  {
    target: 'capability-understand-goals',
    icon: <ExperimentOutlined />,
    title: '理解用户目标',
    text: '把自然语言需求转换成页面导航、入口查找和受控操作计划。',
  },
  {
    target: 'capability-controlled-actions',
    icon: <SafetyCertificateOutlined />,
    title: '受控页面动作',
    text: '只调用已注册 Action，保留风险等级、确认和操作日志边界。',
  },
  {
    target: 'capability-data-analysis',
    icon: <BarChartOutlined />,
    title: '当前列表分析',
    text: '基于 Dataset API 做聚合、趋势、占比和 TopN 分析。',
  },
]

export function HomePage() {
  const [health, setHealth] = useState<HealthState>({ status: 'checking' })
  const { highlightedTarget } = useWebMindActions()

  useEffect(() => {
    const controller = new AbortController()

    fetch(`${apiBaseUrl}/api/health/`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Health check failed with ${response.status}`)
        }

        return response.json() as Promise<{ status: string; service: string }>
      })
      .then((data) => {
        setHealth({ status: 'ready', service: data.service })
      })
      .catch((error: Error) => {
        if (error.name === 'AbortError') {
          return
        }

        setHealth({ status: 'unavailable', message: error.message })
      })

    return () => controller.abort()
  }, [])

  const healthText =
    health.status === 'checking'
      ? '正在检查 API 连接...'
      : health.status === 'ready'
        ? `已连接 ${health.service}`
        : `API 暂不可用：${health.message}`

  return (
    <main className="page home-page">
      <section className={`home-hero ${highlightedTarget === 'home-hero' ? 'action-highlight' : ''}`}>
        <div className="home-copy">
          <Typography.Title level={1}>让复杂网站理解意图并采取行动。</Typography.Title>
          <Typography.Paragraph className="lead">
            WebMind 是面向现代网站的 AI 智能交互层：帮助用户发现入口、完成页面动作、分析当前数据，并让每一步保持可解释、可确认、可审计。
          </Typography.Paragraph>
          <Space size={12} wrap>
            <Button type="primary" size="large" icon={<LoginOutlined />}>
              <Link to="/login">体验登录页</Link>
            </Button>
            <Button size="large" icon={<ReadOutlined />}>
              <Link to="/blog">阅读个人博客</Link>
            </Button>
          </Space>

          <div className="status-row" aria-live="polite">
            <span className={`status-dot status-dot--${health.status}`} />
            <span>{healthText}</span>
          </div>
        </div>

        <Card className="hero-panel" bordered={false}>
          <div className="panel-topline">
            <ApiOutlined />
            <span>Phase 1 Controlled Demo</span>
          </div>
          <div className="workflow-list">
            <div>
              <strong>Page Manifest</strong>
              <span>声明页面能力</span>
            </div>
            <div>
              <strong>Action Registry</strong>
              <span>限制可执行动作</span>
            </div>
            <div>
              <strong>Dataset API</strong>
              <span>暴露受控数据结构</span>
            </div>
          </div>
        </Card>
      </section>

      <Row gutter={[20, 20]} className="stat-strip">
        <Col xs={24} md={8}>
          <Statistic title="低风险动作" value={8} suffix="类" prefix={<CheckCircleOutlined />} />
        </Col>
        <Col xs={24} md={8}>
          <Statistic title="第一阶段页面" value={3} suffix="个" />
        </Col>
        <Col xs={24} md={8}>
          <Statistic title="Mock 分析场景" value={4} suffix="组" />
        </Col>
      </Row>

      <section className="capability-grid" aria-label="WebMind capabilities">
        {capabilities.map((item) => (
          <Card
            key={item.title}
            className={`capability-card ${
              highlightedTarget === item.target ? 'action-highlight' : ''
            }`}
          >
            <div className="capability-icon">{item.icon}</div>
            <Typography.Title level={3}>{item.title}</Typography.Title>
            <Typography.Paragraph>{item.text}</Typography.Paragraph>
          </Card>
        ))}
      </section>
    </main>
  )
}
