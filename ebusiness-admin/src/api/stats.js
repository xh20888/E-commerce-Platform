import { apiGet } from './http'
import { DEFAULT_ORDERS, ORDER_STORAGE_KEY } from '@/mock/orders'
import { ORDER_STATUS_MAP } from '@/utils/order'
import { mockResolve, readCollection } from '@/utils/storage'

const DEAL_STATUSES = ['paid', 'shipped', 'completed']

function roundAmount(value) {
  return Math.round(Number(value || 0) * 100) / 100
}

function isDealOrder(order) {
  return DEAL_STATUSES.includes(order.status)
}

function readOrders() {
  return readCollection(ORDER_STORAGE_KEY, DEFAULT_ORDERS)
}

export function getOrderStatistics() {
  const orders = readOrders()
  const dealOrders = orders.filter(isDealOrder)

  const totalAmount = roundAmount(
    dealOrders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0)
  )

  const statusStats = Object.entries(ORDER_STATUS_MAP)
    .map(([status, config]) => ({
      status,
      label: config.label,
      value: orders.filter((order) => order.status === status).length
    }))
    .filter((item) => item.value > 0)

  const paymentMap = new Map()
  orders.forEach((order) => {
    const name = order.paymentMethod || '其他'
    paymentMap.set(name, (paymentMap.get(name) || 0) + 1)
  })
  const paymentStats = [...paymentMap.entries()].map(([name, value]) => ({ name, value }))

  const dailyMap = new Map()
  orders.forEach((order) => {
    const date = String(order.createdAt || '').slice(0, 10) || '未知日期'
    if (!dailyMap.has(date)) {
      dailyMap.set(date, { date, orderCount: 0, orderAmount: 0 })
    }
    const day = dailyMap.get(date)
    day.orderCount += 1
    if (isDealOrder(order)) {
      day.orderAmount = roundAmount(day.orderAmount + Number(order.totalAmount || 0))
    }
  })
  const dailyStats = [...dailyMap.values()].sort((a, b) => a.date.localeCompare(b.date))

  const completedCount = orders.filter((order) => order.status === 'completed').length
  const pendingShipCount = orders.filter((order) => order.status === 'paid').length

  return mockResolve({
    summary: {
      totalOrders: orders.length,
      dealOrderCount: dealOrders.length,
      totalAmount,
      pendingShipCount,
      completedCount,
      completionRate: dealOrders.length ? (completedCount / dealOrders.length) * 100 : 0,
      averageOrderAmount: dealOrders.length ? roundAmount(totalAmount / dealOrders.length) : 0
    },
    statusStats,
    paymentStats,
    dailyStats
  })
}

export async function getSalesStatistics() {
  const catalog = await apiGet('/catalog')
  const orders = readOrders().filter(isDealOrder)
  const products = catalog.products || []

  const productMap = new Map(products.map((product) => [String(product.id), product]))
  const productSales = new Map()
  const categorySales = new Map()

  let totalQuantity = 0
  let totalAmount = 0

  orders.forEach((order) => {
    const seenProducts = new Set()
    ;(order.items || []).forEach((item) => {
      const quantity = Number(item.quantity) || 0
      if (quantity <= 0) return

      const product = productMap.get(String(item.productId))
      const key = String(item.productId ?? item.productName)
      const amount = roundAmount(Number(item.price || 0) * quantity)
      const categoryName = product?.categoryName || '未分类'

      if (!productSales.has(key)) {
        productSales.set(key, {
          productId: item.productId,
          productName: product?.name || item.productName || '未知商品',
          categoryName,
          quantity: 0,
          amount: 0,
          orderCount: 0
        })
      }

      const current = productSales.get(key)
      current.quantity += quantity
      current.amount = roundAmount(current.amount + amount)
      if (!seenProducts.has(key)) {
        current.orderCount += 1
        seenProducts.add(key)
      }

      totalQuantity += quantity
      totalAmount = roundAmount(totalAmount + amount)
      categorySales.set(categoryName, roundAmount((categorySales.get(categoryName) || 0) + amount))
    })
  })

  const productStats = [...productSales.values()]
    .map((item) => ({
      ...item,
      averagePrice: item.quantity ? roundAmount(item.amount / item.quantity) : 0
    }))
    .sort((a, b) => b.quantity - a.quantity || b.amount - a.amount)
    .map((item, index) => ({ ...item, rank: index + 1 }))

  const categoryStats = [...categorySales.entries()]
    .map(([name, amount]) => ({ name, amount }))
    .sort((a, b) => b.amount - a.amount)

  return {
    summary: {
      totalQuantity,
      totalAmount,
      productCount: productStats.length,
      topProductName: productStats[0]?.productName || '暂无',
      dealOrderCount: orders.length
    },
    productStats,
    categoryStats
  }
}
