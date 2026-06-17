import { describe, expect, test } from 'bun:test'
import { blogPosts } from '../data/blogPosts'
import { filterBlogPosts, paginatePosts } from './blogFilters'

describe('blog filters', () => {
  test('filters posts by category', () => {
    const result = filterBlogPosts(blogPosts, { category: '工程实践' })

    expect(result).toHaveLength(2)
    expect(result.every((post) => post.category === '工程实践')).toBe(true)
  })

  test('searches title, summary, category, and tags', () => {
    const result = filterBlogPosts(blogPosts, { keyword: 'Chart Spec' })

    expect(result.map((post) => post.id)).toEqual(['dataset-first-analysis', 'chart-spec-contract'])
  })

  test('returns an empty list when no post matches', () => {
    expect(filterBlogPosts(blogPosts, { keyword: '不存在的文章' })).toEqual([])
  })

  test('paginates filtered posts with a stable page size', () => {
    const result = paginatePosts(blogPosts, { page: 2, pageSize: 2 })

    expect(result.map((post) => post.id)).toEqual(['dataset-first-analysis', 'demo-dashboard-rhythm'])
  })
})
