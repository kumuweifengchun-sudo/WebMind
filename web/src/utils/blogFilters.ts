import type { BlogPost } from '../data/blogPosts'

export type BlogFilters = {
  category?: BlogPost['category'] | '全部'
  keyword?: string
  tag?: string
}

export type PaginationOptions = {
  page: number
  pageSize: number
}

export function filterBlogPosts(posts: BlogPost[], filters: BlogFilters) {
  const keyword = filters.keyword?.trim().toLowerCase() ?? ''
  const category = filters.category ?? '全部'
  const tag = filters.tag ?? '全部'

  return posts.filter((post) => {
    const matchesCategory = category === '全部' || post.category === category
    const matchesTag = tag === '全部' || post.tags.includes(tag)
    const searchableText = `${post.title} ${post.summary} ${post.category} ${post.tags.join(' ')}`.toLowerCase()
    const matchesKeyword = !keyword || searchableText.includes(keyword)

    return matchesCategory && matchesTag && matchesKeyword
  })
}

export function paginatePosts<T>(items: T[], options: PaginationOptions) {
  const page = Math.max(1, options.page)
  const pageSize = Math.max(1, options.pageSize)
  const start = (page - 1) * pageSize

  return items.slice(start, start + pageSize)
}

export function getBlogTags(posts: BlogPost[]) {
  return Array.from(new Set(posts.flatMap((post) => post.tags))).sort((a, b) => a.localeCompare(b, 'zh-CN'))
}
