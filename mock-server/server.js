import { createServer } from 'node:http'
import { URL } from 'node:url'
import {
  HttpError,
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  getCatalog,
  getCatalogVersion,
  initCatalogStore,
  listCategories,
  listProducts,
  resetCategories,
  resetProducts,
  updateCategory,
  updateProduct
} from './catalog-store.js'
import { initOrderStore, listOrders, getOrder, createOrder, updateOrder, deleteOrder, resetOrders } from './order-store.js'

const HOST = process.env.HOST || '127.0.0.1'
const PORT = Number(process.env.PORT) || 3000
const MAX_BODY_SIZE = 1024 * 1024

const sseClients = new Set()

function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
}

function sendJson(res, status, payload) {
  setCorsHeaders(res)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  })
  res.end(JSON.stringify(payload))
}

async function readBody(req) {
  const chunks = []
  let size = 0

  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY_SIZE) throw new HttpError(413, '请求内容过大')
    chunks.push(chunk)
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim()
  if (!raw) return {}

  try {
    return JSON.parse(raw)
  } catch {
    throw new HttpError(400, '请求数据不是有效的 JSON')
  }
}

function broadcastCatalogChange() {
  const payload = `event: catalog-changed\ndata: ${JSON.stringify({
    version: getCatalogVersion()
  })}\n\n`

  for (const client of sseClients) {
    try {
      client.write(payload)
    } catch {
      sseClients.delete(client)
    }
  }
}

function openCatalogStream(req, res) {
  setCorsHeaders(res)
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no'
  })
  res.write(`event: connected\ndata: ${JSON.stringify({ version: getCatalogVersion() })}\n\n`)

  sseClients.add(res)
  req.on('close', () => {
    sseClients.delete(res)
  })
}

function getStatusQuery(url) {
  const status = url.searchParams.get('status') || ''
  if (status && !['on', 'off'].includes(status)) {
    throw new HttpError(400, '商品状态参数不正确')
  }
  return status
}

const server = createServer(async (req, res) => {
  setCorsHeaders(res)

  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`)
  const { pathname } = url

  try {
    if (req.method === 'GET' && pathname === '/api/health') {
      sendJson(res, 200, {
        ok: true,
        version: getCatalogVersion(),
        time: new Date().toISOString()
      })
      return
    }

    if (req.method === 'GET' && pathname === '/api/catalog/stream') {
      openCatalogStream(req, res)
      return
    }

    if (req.method === 'GET' && pathname === '/api/catalog') {
      sendJson(res, 200, getCatalog({ status: getStatusQuery(url) }))
      return
    }

    if (pathname === '/api/orders') {
      if (req.method === 'GET') {
        sendJson(res, 200, listOrders({
          keyword: url.searchParams.get('keyword') || '',
          status: url.searchParams.get('status') || '',
          page: url.searchParams.get('page') || 1,
          pageSize: url.searchParams.get('pageSize') || 10
        }))
        return
      }
      if (req.method === 'POST') {
        const order = await createOrder(await readBody(req))
        sendJson(res, 201, order)
        return
      }
    }

    if (pathname === '/api/orders/reset' && req.method === 'POST') {
      sendJson(res, 200, await resetOrders())
      return
    }

    const orderMatch = pathname.match(/^\/api\/orders\/([^/]+)$/)
    if (orderMatch) {
      if (req.method === 'GET') {
        const order = getOrder(decodeURIComponent(orderMatch[1]))
        sendJson(res, order ? 200 : 404, order || { message: '订单不存在' })
        return
      }
      if (req.method === 'PUT') {
        sendJson(res, 200, await updateOrder(decodeURIComponent(orderMatch[1]), await readBody(req)))
        return
      }
      if (req.method === 'DELETE') {
        sendJson(res, 200, await deleteOrder(decodeURIComponent(orderMatch[1])))
        return
      }
    }

    if (pathname === '/api/categories') {
      if (req.method === 'GET') {
        sendJson(
          res,
          200,
          listCategories({ keyword: url.searchParams.get('keyword') || '' })
        )
        return
      }

      if (req.method === 'POST') {
        const category = await createCategory(await readBody(req))
        broadcastCatalogChange()
        sendJson(res, 201, category)
        return
      }
    }

    if (pathname === '/api/categories/reset' && req.method === 'POST') {
      const result = await resetCategories()
      broadcastCatalogChange()
      sendJson(res, 200, result)
      return
    }

    const categoryMatch = pathname.match(/^\/api\/categories\/(\d+)$/)
    if (categoryMatch) {
      if (req.method === 'PUT') {
        const category = await updateCategory(categoryMatch[1], await readBody(req))
        broadcastCatalogChange()
        sendJson(res, 200, category)
        return
      }

      if (req.method === 'DELETE') {
        const result = await deleteCategory(categoryMatch[1])
        broadcastCatalogChange()
        sendJson(res, 200, result)
        return
      }
    }

    if (pathname === '/api/products') {
      if (req.method === 'GET') {
        sendJson(
          res,
          200,
          listProducts({
            keyword: url.searchParams.get('keyword') || '',
            categoryId: url.searchParams.get('categoryId') || '',
            status: getStatusQuery(url),
            page: url.searchParams.get('page') || 1,
            pageSize: url.searchParams.get('pageSize') || 10
          })
        )
        return
      }

      if (req.method === 'POST') {
        const product = await createProduct(await readBody(req))
        broadcastCatalogChange()
        sendJson(res, 201, product)
        return
      }
    }

    if (pathname === '/api/products/reset' && req.method === 'POST') {
      const result = await resetProducts()
      broadcastCatalogChange()
      sendJson(res, 200, result)
      return
    }

    const productMatch = pathname.match(/^\/api\/products\/(\d+)$/)
    if (productMatch) {
      if (req.method === 'PUT') {
        const product = await updateProduct(productMatch[1], await readBody(req))
        broadcastCatalogChange()
        sendJson(res, 200, product)
        return
      }

      if (req.method === 'DELETE') {
        const result = await deleteProduct(productMatch[1])
        broadcastCatalogChange()
        sendJson(res, 200, result)
        return
      }
    }

    sendJson(res, 404, { message: '接口不存在' })
  } catch (error) {
    if (!(error instanceof HttpError)) {
      console.error('[mock-api] 请求处理失败：', error)
    }
    sendJson(res, error instanceof HttpError ? error.status : (error.status || 500), {
      message: error instanceof HttpError || error.status ? error.message : '服务内部错误'
    })
  }
})

const heartbeat = setInterval(() => {
  for (const client of sseClients) {
    try {
      client.write(': ping\n\n')
    } catch {
      sseClients.delete(client)
    }
  }
}, 25000)
heartbeat.unref()

await initCatalogStore()
await initOrderStore()

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`[mock-api] 端口 ${PORT} 已被占用，请关闭占用该端口的进程或设置 PORT 后重试`)
  } else {
    console.error('[mock-api] 启动失败：', error)
  }
  process.exit(1)
})

server.listen(PORT, HOST, () => {
  console.log(`[mock-api] 商品 mock 服务已启动：http://${HOST}:${PORT}`)
  console.log('[mock-api] 商品变更会通过 /api/catalog/stream 实时推送给商城前台')
})

function shutdown() {
  for (const client of sseClients) client.end()
  sseClients.clear()
  clearInterval(heartbeat)
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(0), 1000).unref()
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
