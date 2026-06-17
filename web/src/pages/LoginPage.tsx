import { useEffect, useRef, useState } from 'react'
import { Button, Card, Checkbox, Form, Input, Modal, Space, Typography, message, type InputRef } from 'antd'
import { LockOutlined, LoginOutlined, MailOutlined, SafetyCertificateOutlined } from '@ant-design/icons'
import { Link } from 'react-router-dom'
import { subscribeAction } from '../actions/actionBus'
import { useWebMindActions } from '../actions/useWebMindActions'
import { validateLoginValues, type LoginValues } from '../utils/loginValidation'

type LoginFormValues = Required<LoginValues> & {
  remember?: boolean
}

export function LoginPage() {
  const [submittedAccount, setSubmittedAccount] = useState<string>()
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false)
  const accountInputRef = useRef<InputRef>(null)
  const { highlightedTarget } = useWebMindActions()

  useEffect(() => {
    const unsubscribeForgotPassword = subscribeAction('openForgotPasswordModal', () => setForgotPasswordOpen(true))
    const unsubscribeFocusAccount = subscribeAction('focusLoginAccount', () => accountInputRef.current?.focus())

    return () => {
      unsubscribeForgotPassword()
      unsubscribeFocusAccount()
    }
  }, [])

  function handleFinish(values: LoginFormValues) {
    const errors = validateLoginValues(values)

    if (Object.keys(errors).length > 0) {
      return
    }

    setSubmittedAccount(values.account)
    message.success('已完成静态登录校验，未提交到后端')
  }

  return (
    <main className="page login-page">
      <section className="login-shell">
        <div className="login-intro">
          <Typography.Title level={1}>进入 WebMind Demo 工作台</Typography.Title>
          <Typography.Paragraph>
            这个登录页只演示前端交互和表单校验，不连接真实认证接口，也不会提交账号密码。
          </Typography.Paragraph>
          <div className="security-note">
            <SafetyCertificateOutlined />
            <span>Phase 1 保留权限、确认和操作日志边界，不执行高风险自动操作。</span>
          </div>
        </div>

        <Card className={`login-card ${highlightedTarget === 'login-card' ? 'action-highlight' : ''}`} bordered={false}>
          <Typography.Title level={2}>登录</Typography.Title>
          <Form<LoginFormValues>
            layout="vertical"
            autoComplete="off"
            initialValues={{ remember: true }}
            onFinish={handleFinish}
          >
            <Form.Item
              label="账号或邮箱"
              name="account"
              validateTrigger="onBlur"
              rules={[
                {
                  validator: (_, value?: string) => {
                    const error = validateLoginValues({ account: value, password: 'validpass' }).account
                    return error ? Promise.reject(new Error(error)) : Promise.resolve()
                  },
                },
              ]}
            >
              <Input ref={accountInputRef} size="large" prefix={<MailOutlined />} placeholder="demo@webmind.dev" />
            </Form.Item>

            <Form.Item
              label="密码"
              name="password"
              validateTrigger="onBlur"
              rules={[
                {
                  validator: (_, value?: string) => {
                    const error = validateLoginValues({ account: 'webmind_admin', password: value }).password
                    return error ? Promise.reject(new Error(error)) : Promise.resolve()
                  },
                },
              ]}
            >
              <Input.Password size="large" prefix={<LockOutlined />} placeholder="至少 8 位" />
            </Form.Item>

            <div className="form-row">
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox>记住我</Checkbox>
              </Form.Item>
              <Button type="link" onClick={() => setForgotPasswordOpen(true)}>
                忘记密码
              </Button>
            </div>

            <Button type="primary" htmlType="submit" size="large" block icon={<LoginOutlined />}>
              静态登录
            </Button>
          </Form>

          {submittedAccount ? (
            <div className="login-result" role="status">
              已通过校验：{submittedAccount}
            </div>
          ) : null}

          <Space className="login-links" size={12} wrap>
            <Link to="/">返回首页</Link>
            <Link to="/blog">查看博客</Link>
          </Space>
        </Card>
      </section>

      <Modal
        title="找回密码"
        open={forgotPasswordOpen}
        okText="发送重置邮件"
        cancelText="取消"
        onCancel={() => setForgotPasswordOpen(false)}
        onOk={() => {
          message.success('已模拟发送重置邮件')
          setForgotPasswordOpen(false)
        }}
      >
        <Typography.Paragraph>
          这是静态 Demo 弹窗。真实密码重置需要后端认证接口、验证码、频率限制和审计日志。
        </Typography.Paragraph>
      </Modal>
    </main>
  )
}
