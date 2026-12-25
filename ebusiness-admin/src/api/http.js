const API_BASE = import.meta.env.VITE_API_BASE || '/api'

function buildQuery(params = {}) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === '' || value === null || value === undefined) return
    search.set(key, String(value))
  })
  const query = search.toString()
  return query ? `?${query}` : ''
}

async function request(path, { method = 'GET', body, params } = {}) {
  const options = { method, headers: {} }
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(`${API_BASE}${path}${buildQuery(params)}`, options)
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
        : `请求失败（${response.status}）`)
    throw new Error(message)
  }

  return payload
}

export function apiGet(path, params) {
  return request(path, { params })
}

export function apiPost(path, body) {
  return request(path, { method: 'POST', body })
}

export function apiPut(path, body) {
  return request(path, { method: 'PUT', body })
}

export function apiDelete(path) {
  return request(path, { method: 'DELETE' })
}
