export type LoginValues = {
  account?: string
  password?: string
}

export type LoginValidationErrors = Partial<Record<keyof LoginValues, string>>

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const accountPattern = /^[a-zA-Z0-9._-]{3,}$/

export function isValidAccount(account: string) {
  return emailPattern.test(account) || accountPattern.test(account)
}

export function validateLoginValues(values: LoginValues): LoginValidationErrors {
  const errors: LoginValidationErrors = {}
  const account = values.account?.trim() ?? ''
  const password = values.password ?? ''

  if (!account) {
    errors.account = '请输入账号或邮箱'
  } else if (!isValidAccount(account)) {
    errors.account = '请输入有效的邮箱，或至少 3 位账号'
  }

  if (!password) {
    errors.password = '请输入密码'
  } else if (password.length < 8) {
    errors.password = '密码至少 8 位'
  }

  return errors
}
