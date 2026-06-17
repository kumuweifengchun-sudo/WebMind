import { useState } from 'react'
import { Alert, Button, Card, Input, Space, Tag, Typography } from 'antd'
import { RobotOutlined, SendOutlined } from '@ant-design/icons'
import { useLocation } from 'react-router-dom'
import { useWebMindActions } from '../actions/useWebMindActions'
import { requestAIPlan } from '../services/aiClient'
import type { WebMindAction } from '../actions/actionRegistry'

type PanelStatus = 'idle' | 'loading' | 'done' | 'error'

function describeAction(action: WebMindAction) {
  if (action.type === 'navigate') {
    return `跳转到 ${action.target}`
  }
  if (action.type === 'highlightElement') {
    return `高亮 ${action.target}`
  }
  if (action.type === 'openBlogPreview') {
    return `打开文章预览 ${action.postId}`
  }
  if (action.type === 'openForgotPasswordModal') {
    return '打开忘记密码弹窗'
  }
  return '聚焦登录账号输入框'
}

export function WebMindPanel() {
  const location = useLocation()
  const { executePlan } = useWebMindActions()
  const [input, setInput] = useState('')
  const [reply, setReply] = useState('可以试试：打开博客精选文章、跳转登录页、打开忘记密码弹窗、看看受控页面动作。')
  const [actions, setActions] = useState<WebMindAction[]>([])
  const [status, setStatus] = useState<PanelStatus>('idle')
  const [error, setError] = useState<string>()

  async function handleSubmit() {
    const message = input.trim()
    if (!message) {
      return
    }

    setStatus('loading')
    setError(undefined)
    try {
      const response = await requestAIPlan(message, location.pathname)
      const execution = await executePlan(response.plan)

      setReply(response.reply)
      setActions(execution.map((item) => item.action))
      setStatus('done')
      setInput('')
    } catch (caught) {
      setStatus('error')
      setError(caught instanceof Error ? caught.message : 'AI 编排失败')
    }
  }

  return (
    <aside className="webmind-panel" aria-label="WebMind AI 面板">
      <Card bordered={false}>
        <div className="panel-heading">
          <div className="panel-icon">
            <RobotOutlined />
          </div>
          <div>
            <Typography.Title level={2}>WebMind AI</Typography.Title>
            <Typography.Text>自然语言驱动页面动作</Typography.Text>
          </div>
        </div>

        <Input.TextArea
          value={input}
          autoSize={{ minRows: 3, maxRows: 5 }}
          placeholder="例如：打开博客精选文章"
          onChange={(event) => setInput(event.target.value)}
          onPressEnter={(event) => {
            if (!event.shiftKey) {
              event.preventDefault()
              void handleSubmit()
            }
          }}
        />

        <Button type="primary" block icon={<SendOutlined />} loading={status === 'loading'} onClick={handleSubmit}>
          询问并执行
        </Button>

        <div className="panel-reply">
          <Typography.Text>{reply}</Typography.Text>
        </div>

        {actions.length > 0 ? (
          <Space className="panel-actions" size={8} wrap>
            {actions.map((action, index) => (
              <Tag key={`${action.type}-${index}`} color="blue">
                {describeAction(action)}
              </Tag>
            ))}
          </Space>
        ) : null}

        {error ? <Alert type="warning" showIcon message={error} /> : null}
      </Card>
    </aside>
  )
}
