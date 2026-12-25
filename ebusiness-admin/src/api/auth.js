import { DEFAULT_ADMIN } from '@/mock/users'
import { mockReject, mockResolve } from '@/utils/storage'

export function login({ username, password } = {}) {
  const account = String(username ?? '').trim()
  const pass = String(password ?? '')

  if (!account || !pass) return mockReject('请输入账号和密码')
  if (account !== DEFAULT_ADMIN.username || pass !== DEFAULT_ADMIN.password) {
    return mockReject('账号或密码错误，请检查后重试')
  }

  return mockResolve({
    token: `demo-token-${Date.now()}`,
    user: {
      username: DEFAULT_ADMIN.username,
      name: DEFAULT_ADMIN.name
    }
  })
}

export function logout() {
  return mockResolve({ ok: true })
}
