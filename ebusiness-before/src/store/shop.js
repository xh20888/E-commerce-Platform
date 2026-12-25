import { reactive, computed } from 'vue'
import { createCatalogStream, fetchCatalog } from '@/api/catalog'

const STORAGE_KEY = 'aurora-store-v1'
const FALLBACK_PRODUCT_IMAGE = '/product-fallback.svg'

function readSaved() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') } catch (_) { return {} }
}

const saved = typeof window !== 'undefined' ? readSaved() : {}

export const shop = reactive({
  products: [],
  categories: [],
  catalogLoaded: false,
  catalogLoading: false,
  catalogError: '',
  cart: Array.isArray(saved.cart) ? saved.cart : [],
  favorites: Array.isArray(saved.favorites) ? saved.favorites : [],
  orders: Array.isArray(saved.orders) ? saved.orders : [],
  user: saved.user || null,
  profile: saved.profile || { name: '', phone: '', email: '', address: '' },
  lastOrderId: null
})

function persist() {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ cart: shop.cart, favorites: shop.favorites, orders: shop.orders, user: shop.user, profile: shop.profile }))
}

function mapProduct(product) {
  const price = Number(product.price) || 0
  const originalPrice = Number(product.originalPrice)

  return {
    id: String(product.id),
    name: product.name || '未命名商品',
    subtitle: product.subtitle || 'AURORA SELECT · 精选好物',
    categoryId: product.categoryId,
    category: product.categoryName || '未分类',
    price,
    originalPrice: Number.isFinite(originalPrice) && originalPrice > 0 ? originalPrice : price,
    rating: Number(product.rating) || 4.8,
    reviews: Number(product.reviews) || 0,
    tag: product.tag || '',
    color: product.color || 'blue',
    image: product.image || FALLBACK_PRODUCT_IMAGE,
    description: product.description || '',
    specs: Array.isArray(product.specs) ? product.specs : [],
    stock: Number(product.stock) || 0
  }
}

function pruneInvalidReferences(validIds) {
  const cart = shop.cart.filter((item) => validIds.has(String(item.productId)))
  const favorites = shop.favorites.filter((id) => validIds.has(String(id)))
  const changed = cart.length !== shop.cart.length || favorites.length !== shop.favorites.length

  if (changed) {
    shop.cart = cart
    shop.favorites = favorites
    persist()
  }
}

function applyCatalog(payload) {
  const categories = Array.isArray(payload.categories) ? payload.categories : []
  const products = (Array.isArray(payload.products) ? payload.products : []).map(mapProduct)
  const validIds = new Set(products.map((product) => product.id))
  const presentCategories = new Set(products.map((product) => product.category))

  const orderedCategories = categories
    .map((category) => category.name)
    .filter((name) => presentCategories.has(name))
  products.forEach((product) => {
    if (!orderedCategories.includes(product.category)) orderedCategories.push(product.category)
  })

  shop.products = products
  shop.categories = orderedCategories
  shop.catalogLoaded = true
  shop.catalogError = ''
  pruneInvalidReferences(validIds)
}

let catalogRequestSeq = 0
let catalogStream = null
let refreshTimer = null
let focusHandler = null
let visibilityHandler = null

export async function loadCatalog() {
  const seq = ++catalogRequestSeq
  shop.catalogLoading = true

  try {
    const payload = await fetchCatalog({ status: 'on' })
    if (seq !== catalogRequestSeq) return
    applyCatalog(payload)
  } catch (error) {
    if (seq === catalogRequestSeq) {
      shop.catalogError = error?.message || '商品数据加载失败'
    }
    throw error
  } finally {
    if (seq === catalogRequestSeq) shop.catalogLoading = false
  }
}

function scheduleCatalogRefresh() {
  clearTimeout(refreshTimer)
  refreshTimer = setTimeout(() => {
    loadCatalog().catch(() => {})
  }, 120)
}

export function startCatalogRealtime() {
  if (catalogStream || typeof window === 'undefined') return catalogStream

  catalogStream = createCatalogStream()
  catalogStream.addEventListener('open', scheduleCatalogRefresh)
  catalogStream.addEventListener('catalog-changed', scheduleCatalogRefresh)

  focusHandler = scheduleCatalogRefresh
  visibilityHandler = () => {
    if (!document.hidden) scheduleCatalogRefresh()
  }
  window.addEventListener('focus', focusHandler)
  document.addEventListener('visibilitychange', visibilityHandler)

  return catalogStream
}

export function stopCatalogRealtime() {
  if (catalogStream) {
    catalogStream.close()
    catalogStream = null
  }
  clearTimeout(refreshTimer)
  if (focusHandler) window.removeEventListener('focus', focusHandler)
  if (visibilityHandler) document.removeEventListener('visibilitychange', visibilityHandler)
  focusHandler = null
  visibilityHandler = null
}

export const cartCount = computed(() => shop.cart.reduce((sum, item) => sum + item.quantity, 0))
export const cartTotal = computed(() => shop.cart.reduce((sum, item) => {
  const product = productById(item.productId)
  return sum + (product ? product.price * item.quantity : 0)
}, 0))
export const favoriteCount = computed(() => shop.favorites.length)
export const productById = (id) => shop.products.find((item) => item.id === String(id))
export const cartProducts = computed(() => shop.cart.map((line) => ({ ...line, product: productById(line.productId) })).filter((line) => line.product))

export function addToCart(productId, quantity = 1) {
  const id = String(productId)
  if (!productById(id)) return
  const found = shop.cart.find((item) => String(item.productId) === id)
  if (found) found.quantity = Math.min(99, found.quantity + quantity)
  else shop.cart.push({ productId: id, quantity })
  persist()
}

export function setCartQuantity(productId, quantity) {
  const id = String(productId)
  if (quantity <= 0) shop.cart = shop.cart.filter((item) => String(item.productId) !== id)
  else { const found = shop.cart.find((item) => String(item.productId) === id); if (found) found.quantity = Math.min(99, quantity) }
  persist()
}

export function removeFromCart(productId) {
  const id = String(productId)
  shop.cart = shop.cart.filter((item) => String(item.productId) !== id)
  persist()
}

export function toggleFavorite(productId) {
  const id = String(productId)
  const index = shop.favorites.indexOf(id)
  if (index >= 0) shop.favorites.splice(index, 1)
  else shop.favorites.push(id)
  persist()
}

export function isFavorite(productId) {
  return shop.favorites.includes(String(productId))
}

export function signIn(account, password) {
  if (!account || !password) return { ok: false, message: '请输入账号和密码。' }
  const users = JSON.parse(localStorage.getItem('aurora-users') || '[]')
  const match = users.find((item) => (item.email === account || item.phone === account || item.name === account) && item.password === password)
  if (!match && users.length) return { ok: false, message: '账号或密码不正确，请检查后重试。' }
  const user = match || { name: account.includes('@') ? account.split('@')[0] : 'Aurora 用户', email: account.includes('@') ? account : '', phone: '', password }
  shop.user = { name: user.name, email: user.email, phone: user.phone }
  shop.profile = { name: user.name, email: user.email, phone: user.phone, address: user.address || '' }
  persist()
  return { ok: true }
}

export function registerUser(form) {
  const users = JSON.parse(localStorage.getItem('aurora-users') || '[]')
  if (users.some((item) => item.email === form.email || item.phone === form.phone)) return { ok: false, message: '该邮箱或手机号已注册。' }
  users.push({ ...form })
  localStorage.setItem('aurora-users', JSON.stringify(users))
  shop.user = { name: form.name, email: form.email, phone: form.phone }
  shop.profile = { name: form.name, email: form.email, phone: form.phone, address: '' }
  persist()
  return { ok: true }
}

export function signOut() { shop.user = null; persist() }

export function saveProfile(profile) {
  shop.profile = { ...profile }
  if (shop.user) shop.user = { name: profile.name, email: profile.email, phone: profile.phone }
  persist()
}

export function createOrder({ address, phone, recipient, note }) {
  const lines = shop.cart.map((item) => ({ ...item, product: productById(item.productId) })).filter((item) => item.product)
  if (!lines.length) return null
  const order = { id: `AU${Date.now().toString().slice(-9)}`, createdAt: new Date().toISOString(), status: '待发货', address, phone, recipient, note, items: lines.map((line) => ({ productId: line.productId, name: line.product.name, image: line.product.image, price: line.product.price, quantity: line.quantity })), total: lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0) }
  shop.orders.unshift(order)
  shop.cart = []
  shop.lastOrderId = order.id
  persist()
  return order
}

export function currency(value) {
  return `¥${Number(value || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}
