const API_BASE = process.env.VUE_APP_API_BASE || '/api'

function catalogUrl(status) {
  const query = new URLSearchParams()
  if (status) query.set('status', status)
  const text = query.toString()
  return `${API_BASE}/catalog${text ? `?${text}` : ''}`
}

export async function fetchCatalog({ status = 'on' } = {}) {
  let response
  try {
    response = await fetch(catalogUrl(status), {
      cache: 'no-store',
      headers: { Accept: 'application/json' }
    })
  } catch {
    throw new Error('无法连接商品服务，请确认 mock API 已启动')
  }

  let payload = null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => null)
  }

  if (!response.ok) {
    const message =
      payload?.message ||
      (response.status >= 500
        ? '商品服务暂不可用，请确认 mock API 已启动'
        : `商品服务请求失败（${response.status}）`)
    throw new Error(message)
  }

  if (!payload) throw new Error('商品服务返回数据为空')
  return payload
}

export function createCatalogStream() {
  return new EventSource(`${API_BASE}/catalog/stream`)
}
