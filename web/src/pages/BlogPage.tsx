import { useEffect, useMemo, useState } from 'react'
import { Button, Card, Drawer, Empty, Input, Pagination, Select, Space, Tag, Typography } from 'antd'
import { CalendarOutlined, ClockCircleOutlined, ReadOutlined, SearchOutlined } from '@ant-design/icons'
import { subscribeAction } from '../actions/actionBus'
import { useWebMindActions } from '../actions/useWebMindActions'
import { blogPosts, type BlogPost } from '../data/blogPosts'
import { filterBlogPosts, getBlogTags, paginatePosts } from '../utils/blogFilters'

const categories: Array<BlogPost['category'] | '全部'> = ['全部', '产品思考', '工程实践', 'AI 安全', '设计札记']
const pageSize = 4

export function BlogPage() {
  const [keyword, setKeyword] = useState('')
  const [category, setCategory] = useState<BlogPost['category'] | '全部'>('全部')
  const [tag, setTag] = useState('全部')
  const [page, setPage] = useState(1)
  const [selectedPost, setSelectedPost] = useState<BlogPost>()
  const { highlightedTarget } = useWebMindActions()

  const allTags = useMemo(() => ['全部', ...getBlogTags(blogPosts)], [])
  const filteredPosts = useMemo(() => filterBlogPosts(blogPosts, { keyword, category, tag }), [category, keyword, tag])
  const pagedPosts = useMemo(() => paginatePosts(filteredPosts, { page, pageSize }), [filteredPosts, page])
  const featuredPost = blogPosts.find((post) => post.featured) ?? blogPosts[0]

  useEffect(() => {
    return subscribeAction('openBlogPreview', (action) => {
      if (action.type !== 'openBlogPreview') {
        return
      }

      const post = blogPosts.find((item) => item.id === action.postId)
      if (post) {
        setSelectedPost(post)
      }
    })
  }, [])

  function resetPage(next: () => void) {
    next()
    setPage(1)
  }

  return (
    <main className="page blog-page">
      <section className="blog-hero">
        <div>
          <Typography.Title level={1}>个人博客</Typography.Title>
          <Typography.Paragraph>
            记录 WebMind 的产品判断、工程边界、AI 安全和界面设计笔记。这里使用本地 mock 数据，适合第一阶段静态演示。
          </Typography.Paragraph>
        </div>
        <Card
          className={`featured-post ${highlightedTarget === 'blog-featured-post' ? 'action-highlight' : ''}`}
          bordered={false}
        >
          <Tag color="blue">精选</Tag>
          <Typography.Title level={3}>{featuredPost.title}</Typography.Title>
          <Typography.Paragraph>{featuredPost.summary}</Typography.Paragraph>
          <Button type="primary" icon={<ReadOutlined />} onClick={() => setSelectedPost(featuredPost)}>
            阅读预览
          </Button>
        </Card>
      </section>

      <section
        className={`blog-toolbar ${highlightedTarget === 'blog-toolbar' ? 'action-highlight' : ''}`}
        aria-label="博客筛选"
      >
        <Input
          allowClear
          size="large"
          prefix={<SearchOutlined />}
          placeholder="搜索文章、标签或摘要"
          value={keyword}
          onChange={(event) => resetPage(() => setKeyword(event.target.value))}
        />
        <Select
          size="large"
          value={category}
          options={categories.map((value) => ({ value, label: value }))}
          onChange={(value) => resetPage(() => setCategory(value))}
        />
        <Select
          size="large"
          value={tag}
          options={allTags.map((value) => ({ value, label: value }))}
          onChange={(value) => resetPage(() => setTag(value))}
        />
      </section>

      <section className="post-list" aria-label="文章列表">
        {pagedPosts.length > 0 ? (
          pagedPosts.map((post) => (
            <Card key={post.id} className="post-card">
              <div className="post-card-main">
                <Space size={8} wrap>
                  <Tag color="geekblue">{post.category}</Tag>
                  {post.tags.slice(0, 3).map((postTag) => (
                    <Tag key={postTag}>{postTag}</Tag>
                  ))}
                </Space>
                <Typography.Title level={2}>{post.title}</Typography.Title>
                <Typography.Paragraph>{post.summary}</Typography.Paragraph>
                <Space className="post-meta" size={16} wrap>
                  <span>
                    <CalendarOutlined /> {post.publishedAt}
                  </span>
                  <span>
                    <ClockCircleOutlined /> {post.readMinutes} 分钟阅读
                  </span>
                </Space>
              </div>
              <Button icon={<ReadOutlined />} onClick={() => setSelectedPost(post)}>
                预览
              </Button>
            </Card>
          ))
        ) : (
          <Empty description="没有找到匹配的文章" />
        )}
      </section>

      <Pagination
        className="blog-pagination"
        current={page}
        pageSize={pageSize}
        total={filteredPosts.length}
        onChange={setPage}
        showSizeChanger={false}
      />

      <Drawer
        title={selectedPost?.title}
        open={Boolean(selectedPost)}
        width={520}
        onClose={() => setSelectedPost(undefined)}
      >
        {selectedPost ? (
          <article className="post-preview">
            <Space size={8} wrap>
              <Tag color="geekblue">{selectedPost.category}</Tag>
              {selectedPost.tags.map((postTag) => (
                <Tag key={postTag}>{postTag}</Tag>
              ))}
            </Space>
            <Typography.Paragraph className="post-preview-summary">{selectedPost.summary}</Typography.Paragraph>
            <Typography.Paragraph>
              这是静态预览入口。正式博客详情页可以在后续阶段扩展为独立路由、Markdown 内容渲染或后端文章接口。
            </Typography.Paragraph>
          </article>
        ) : null}
      </Drawer>
    </main>
  )
}
