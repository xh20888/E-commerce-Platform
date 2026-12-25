import { computed, reactive } from 'vue'

const STORAGE_KEY = 'ebusiness-admin-auth-v1'

function readSession() {
  if (typeof localStorage === 'undefined') return null

  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const session = JSON.parse(raw)
    if (session && session.token && session.user) return session
  } catch {
    // 登录状态失效时按未登录处理
  }

  return null
}

const initialSession = readSession()

export const authState = reactive({
  token: initialSession?.token || '',
  user: initialSession?.user || null
})

export const isAuthenticated = computed(() => Boolean(authState.token && authState.user))

export function saveSession(session) {
  authState.token = session.token
  authState.user = session.user

  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ token: session.token, user: session.user })
    )
  }
}

export function clearSession() {
  authState.token = ''
  authState.user = null

  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY)
  }
}
