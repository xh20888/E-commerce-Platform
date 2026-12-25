export const MOCK_DELAY = 150

export function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

export function readCollection(key, defaults) {
  if (typeof localStorage === 'undefined') return clone(defaults)

  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    // 本地数据损坏时回退到演示数据
  }

  const fallback = clone(defaults)
  writeCollection(key, fallback)
  return fallback
}

export function writeCollection(key, value) {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(key, JSON.stringify(value))
}

export function mockResolve(value, delay = MOCK_DELAY) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(clone(value)), delay)
  })
}

export function mockReject(message, delay = MOCK_DELAY) {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error(message)), delay)
  })
}
