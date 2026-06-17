import { describe, expect, test } from 'bun:test'
import { isValidAccount, validateLoginValues } from './loginValidation'

describe('login validation', () => {
  test('requires account and password', () => {
    expect(validateLoginValues({})).toEqual({
      account: '请输入账号或邮箱',
      password: '请输入密码',
    })
  })

  test('rejects invalid account input', () => {
    expect(validateLoginValues({ account: 'ab', password: 'password123' })).toEqual({
      account: '请输入有效的邮箱，或至少 3 位账号',
    })
  })

  test('rejects short passwords', () => {
    expect(validateLoginValues({ account: 'demo@webmind.dev', password: 'short' })).toEqual({
      password: '密码至少 8 位',
    })
  })

  test('accepts email or username accounts', () => {
    expect(isValidAccount('demo@webmind.dev')).toBe(true)
    expect(isValidAccount('webmind_admin')).toBe(true)
  })
})
