import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const MODULE_DIR = dirname(fileURLToPath(import.meta.url))
const DATA_FILE = join(MODULE_DIR, 'data', 'orders.json')
let orders = []
let nextId = 1

async function persist() {
  await mkdir(dirname(DATA_FILE), { recursive: true })
  await writeFile(DATA_FILE, JSON.stringify({ nextId, orders }, null, 2), 'utf8')
}

export async function initOrderStore() {
  try {
    const saved = JSON.parse(await readFile(DATA_FILE, 'utf8'))
    orders = Array.isArray(saved.orders) ? saved.orders : []
    nextId = Number(saved.nextId) || (orders.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1)
  } catch {
    orders = []
    nextId = 1
    await persist()
  }
}

export function listOrders({ keyword = '', status = '', page = 1, pageSize = 10 } = {}) {
  const text = String(keyword).trim().toLowerCase()
  let result = [...orders]
  if (status) result = result.filter((item) => item.status === status)
  if (text) result = result.filter((item) =>
    String(item.orderNo).toLowerCase().includes(text) ||
    String(item.buyer).toLowerCase().includes(text) ||
    String(item.phone).includes(text) ||
    (item.items || []).some((line) => String(line.productName).toLowerCase().includes(text))
  )
  result.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
  const safePage = Math.max(1, Number(page) || 1)
  const safeSize = Math.min(100, Math.max(1, Number(pageSize) || 10))
  return { list: result.slice((safePage - 1) * safeSize, safePage * safeSize), total: result.length, page: safePage, pageSize: safeSize }
}

export function getOrder(id) {
  return orders.find((item) => String(item.id) === String(id)) || null
}

export async function createOrder(input = {}) {
  const items = Array.isArray(input.items) ? input.items : []
  if (!items.length) throw Object.assign(new Error('订单至少需要包含一件商品'), { status: 400 })
  const normalizedItems = items.map((item) => ({
    productId: String(item.productId ?? ''),
    productName: String(item.productName || item.name || '商品'),
    image: String(item.image || ''),
    price: Math.max(0, Number(item.price) || 0),
    quantity: Math.max(1, Math.floor(Number(item.quantity) || 1))
  }))
  const totalAmount = Math.round(normalizedItems.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100
  const id = nextId++
  const orderNo = String(input.orderNo || `AU${Date.now()}${String(id).padStart(4, '0')}`)
  const order = {
    id, orderNo, buyer: String(input.buyer || input.recipient || '商城用户'),
    phone: String(input.phone || ''), address: String(input.address || ''),
    remark: String(input.remark || input.note || ''), paymentMethod: String(input.paymentMethod || '模拟支付'),
    status: 'paid', createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
    totalAmount, items: normalizedItems
  }
  orders.unshift(order)
  await persist()
  return order
}

export async function updateOrder(id, input = {}) {
  const order = getOrder(id)
  if (!order) throw Object.assign(new Error('订单不存在'), { status: 404 })
  if (input.status && ['pending', 'paid', 'shipped', 'completed', 'cancelled'].includes(input.status)) order.status = input.status
  await persist()
  return order
}

export async function deleteOrder(id) {
  const index = orders.findIndex((item) => String(item.id) === String(id))
  if (index < 0) throw Object.assign(new Error('订单不存在'), { status: 404 })
  orders.splice(index, 1)
  await persist()
  return { id }
}

export async function resetOrders() {
  orders = []
  nextId = 1
  await persist()
  return { total: 0 }
}
