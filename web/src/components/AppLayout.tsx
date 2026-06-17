import { Button, Layout, Space } from 'antd'
import { LoginOutlined, ReadOutlined, RocketOutlined } from '@ant-design/icons'
import type { ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { appRoutes } from '../routes/appRoutes'
import { WebMindPanel } from './WebMindPanel'

const brandLogoPath = '/brand/webmind-logo.png'

type AppLayoutProps = {
  children: ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  const location = useLocation()

  return (
    <Layout className="app-shell">
      <header className="site-header">
        <Link to="/" className="brand-link" aria-label="WebMind 首页">
          <img src={brandLogoPath} alt="WebMind logo" />
          <span>WebMind</span>
        </Link>

        <nav className="site-nav" aria-label="主导航">
          {appRoutes.map((route) => (
            <NavLink key={route.key} to={route.path} className={({ isActive }) => (isActive ? 'active' : undefined)}>
              {route.label}
            </NavLink>
          ))}
        </nav>

        <Space className="header-actions" size={10}>
          <Button icon={<ReadOutlined />}>
            <Link to="/blog">博客</Link>
          </Button>
          <Button type="primary" icon={location.pathname === '/login' ? <RocketOutlined /> : <LoginOutlined />}>
            <Link to="/login">进入 Demo</Link>
          </Button>
        </Space>
      </header>

      <Layout.Content>{children}</Layout.Content>
      <WebMindPanel />
    </Layout>
  )
}
