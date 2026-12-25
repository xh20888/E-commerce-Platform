import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DEFAULT_CATEGORIES } from '../ebusiness-admin/src/mock/categories.js'
import { DEFAULT_PRODUCTS } from '../ebusiness-admin/src/mock/products.js'

const MODULE_DIR = dirname(fileURLToPath(import.meta.url))
const DATA_DIR = join(MODULE_DIR, 'data')
const DATA_FILE = join(DATA_DIR, 'catalog.json')

const PRODUCT_STATUSES = ['on', 'off']

const CATEGORY_IMAGES = {
  1: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1100&q=85',
  2: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1100&q=85',
  3: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=1100&q=85',
  4: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1100&q=85'
}

let state = {
  version: 0,
  categories: [],
  products: []
}

export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

function clone(value) {
  return structuredClone(value)
}

function pad(value) {
  return String(value).padStart(2, '0')
}

function formatDateTime(date = new Date()) {
  return [
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  ].join(' ')
}

function createSeedState() {
  return {
    version: 0,
    categories: clone(DEFAULT_CATEGORIES),
    products: clone(DEFAULT_PRODUCTS)
  }
}

async function persist() {
  await mkdir(DATA_DIR, { recursive: true })
  await writeFile(DATA_FILE, `${JSON.stringify(state, null, 2)}\n`, 'utf8')
}

async function commit() {
  state.version += 1
  await persist()
  return state.version
}

function nextId(list) {
  return list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
}

function categoryMap() {
  return new Map(state.categories.map((category) => [String(category.id), category.name]))
}

function decorateProduct(product, categories = categoryMap()) {
  return {
    ...product,
    categoryName: categories.get(String(product.categoryId)) || '未分类'
  }
}

function sortedProducts(products = state.products) {
  return [...products].sort(
    (a, b) =>
      String(b.createdAt || '').localeCompare(String(a.createdAt || '')) ||
      Number(b.id) - Number(a.id)
  )
}

function productCountInCategory(categoryId) {
  return state.products.filter((product) => String(product.categoryId) === String(categoryId)).length
}

function normalizeCategoryPayload(payload, editingId = null) {
  const name = String(payload?.name ?? '').trim()
  const description = String(payload?.description ?? '').trim()

  if (!name) throw new HttpError(400, '请输入类型名称')
  if (name.length > 20) throw new HttpError(400, '类型名称不能超过 20 个字符')
  if (description.length > 100) throw new HttpError(400, '类型描述不能超过 100 个字符')

  const duplicated = state.categories.some(
    (category) =>
      (editingId === null || String(category.id) !== String(editingId)) &&
      category.name.toLowerCase() === name.toLowerCase()
  )
  if (duplicated) throw new HttpError(409, '类型名称已存在')

  return { name, description }
}

function normalizeProductPayload(payload, editingId = null) {
  const name = String(payload?.name ?? '').trim()
  const description = String(payload?.description ?? '').trim()
  const status = payload?.status

  if (!name) throw new HttpError(400, '请输入商品名称')
  if (name.length > 60) throw new HttpError(400, '商品名称不能超过 60 个字符')

  const rawCategoryId = payload?.categoryId
  if (rawCategoryId === '' || rawCategoryId === null || rawCategoryId === undefined) {
    throw new HttpError(400, '请选择商品类型')
  }

  const categoryId = Number(rawCategoryId)
  if (
    !Number.isFinite(categoryId) ||
    !state.categories.some((category) => Number(category.id) === categoryId)
  ) {
    throw new HttpError(400, '所选商品类型不存在')
  }

  const rawPrice = payload?.price
  const price = Number(rawPrice)
  if (
    rawPrice === '' ||
    rawPrice === null ||
    rawPrice === undefined ||
    !Number.isFinite(price) ||
    price < 0 ||
    price > 999999
  ) {
    throw new HttpError(400, '商品价格需在 0 ~ 999999 之间')
  }

  const rawStock = payload?.stock
  const stock = Number(rawStock)
  if (
    rawStock === '' ||
    rawStock === null ||
    rawStock === undefined ||
    !Number.isFinite(stock) ||
    !Number.isInteger(stock) ||
    stock < 0 ||
    stock > 999999
  ) {
    throw new HttpError(400, '库存需为 0 ~ 999999 的整数')
  }

  if (!PRODUCT_STATUSES.includes(status)) throw new HttpError(400, '请选择正确的商品状态')
  if (description.length > 200) throw new HttpError(400, '商品描述不能超过 200 个字符')

  const duplicated = state.products.some(
    (product) =>
      (editingId === null || String(product.id) !== String(editingId)) &&
      product.name.toLowerCase() === name.toLowerCase()
  )
  if (duplicated) throw new HttpError(409, '商品名称已存在')

  return {
    name,
    categoryId,
    price: Math.round(price * 100) / 100,
    stock,
    status,
    description
  }
}

export async function initCatalogStore() {
  await mkdir(DATA_DIR, { recursive: true })

  try {
    const raw = await readFile(DATA_FILE, 'utf8')
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed.categories) && Array.isArray(parsed.products)) {
      state = {
        version: Number(parsed.version) || 0,
        categories: parsed.categories,
        products: parsed.products
      }
      return
    }
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.warn(`[mock-api] 读取数据文件失败，将使用初始数据：${error.message}`)
    }
  }

  state = createSeedState()
  await persist()
}

export function getCatalogVersion() {
  return state.version
}

export function listCategories({ keyword = '' } = {}) {
  const text = String(keyword ?? '').trim().toLowerCase()
  let categories = state.categories.map((category) => ({
    ...category,
    productCount: productCountInCategory(category.id)
  }))

  if (text) {
    categories = categories.filter((category) =>
      `${category.name} ${category.description}`.toLowerCase().includes(text)
    )
  }

  return categories.sort((a, b) => Number(a.id) - Number(b.id))
}

export function listProducts({
  keyword = '',
  categoryId = '',
  status = '',
  page = 1,
  pageSize = 10
} = {}) {
  const text = String(keyword ?? '').trim().toLowerCase()
  const categories = categoryMap()
  let products = state.products.map((product) => decorateProduct(product, categories))

  if (text) {
    products = products.filter((product) =>
      `${product.name} ${product.description} ${product.categoryName}`.toLowerCase().includes(text)
    )
  }

  if (categoryId !== '' && categoryId !== null && categoryId !== undefined) {
    products = products.filter((product) => String(product.categoryId) === String(categoryId))
  }

  if (status) {
    products = products.filter((product) => product.status === status)
  }

  products = sortedProducts(products)

  const safeSize = Math.min(100, Math.max(1, Number(pageSize) || 10))
  const safePage = Math.max(1, Number(page) || 1)
  const total = products.length
  const start = (safePage - 1) * safeSize

  return {
    list: products.slice(start, start + safeSize),
    total,
    page: safePage,
    pageSize: safeSize
  }
}

export function getCatalog({ status = '' } = {}) {
  const categories = categoryMap()
  let products = state.products.map((product) => decorateProduct(product, categories))
  if (status) products = products.filter((product) => product.status === status)

  return {
    version: state.version,
    categories: listCategories().map((category) => ({
      ...category,
      productCount: Number(category.productCount) || 0
    })),
    products: sortedProducts(products)
  }
}

export async function createCategory(payload) {
  const value = normalizeCategoryPayload(payload)
  const category = {
    id: nextId(state.categories),
    ...value,
    createdAt: formatDateTime()
  }

  state.categories.push(category)
  await commit()
  return { ...category, productCount: 0 }
}

export async function updateCategory(id, payload) {
  const index = state.categories.findIndex((category) => String(category.id) === String(id))
  if (index === -1) throw new HttpError(404, '商品类型不存在')

  const value = normalizeCategoryPayload(payload, state.categories[index].id)
  state.categories[index] = { ...state.categories[index], ...value }
  await commit()
  return {
    ...state.categories[index],
    productCount: productCountInCategory(state.categories[index].id)
  }
}

export async function deleteCategory(id) {
  const index = state.categories.findIndex((category) => String(category.id) === String(id))
  if (index === -1) throw new HttpError(404, '商品类型不存在')

  const productCount = productCountInCategory(id)
  if (productCount > 0) {
    throw new HttpError(409, `该类型下还有 ${productCount} 件商品，请先调整商品类型后再删除`)
  }

  const [removed] = state.categories.splice(index, 1)
  await commit()
  return { id: removed.id }
}

export async function createProduct(payload) {
  const value = normalizeProductPayload(payload)
  const product = {
    id: nextId(state.products),
    ...value,
    createdAt: formatDateTime(),
    subtitle: 'AURORA SELECT · 精选上新',
    originalPrice: value.price,
    rating: 4.8,
    reviews: 0,
    tag: '新品上架',
    color: 'blue',
    image: CATEGORY_IMAGES[value.categoryId] || '',
    specs: []
  }

  state.products.push(product)
  await commit()
  return decorateProduct(product)
}

export async function updateProduct(id, payload) {
  const index = state.products.findIndex((product) => String(product.id) === String(id))
  if (index === -1) throw new HttpError(404, '商品不存在')

  const value = normalizeProductPayload(payload, state.products[index].id)
  state.products[index] = { ...state.products[index], ...value }
  await commit()
  return decorateProduct(state.products[index])
}

export async function deleteProduct(id) {
  const index = state.products.findIndex((product) => String(product.id) === String(id))
  if (index === -1) throw new HttpError(404, '商品不存在')

  const [removed] = state.products.splice(index, 1)
  await commit()
  return { id: removed.id }
}

export async function resetProducts() {
  const categoryIds = new Set(state.categories.map((category) => String(category.id)))
  const missingCategories = DEFAULT_PRODUCTS.filter(
    (product) => !categoryIds.has(String(product.categoryId))
  )

  if (missingCategories.length) {
    throw new HttpError(409, '初始商品数据依赖的商品类型已被删除，请先恢复类型数据')
  }

  state.products = clone(DEFAULT_PRODUCTS)
  await commit()
  return { total: state.products.length }
}

export async function resetCategories() {
  const defaultIds = new Set(DEFAULT_CATEGORIES.map((category) => String(category.id)))
  const customProducts = state.products.filter(
    (product) => !defaultIds.has(String(product.categoryId))
  )

  if (customProducts.length) {
    throw new HttpError(409, '仍有商品使用自定义商品类型，无法只恢复类型数据，请先调整这些商品')
  }

  state.categories = clone(DEFAULT_CATEGORIES)
  await commit()
  return { total: state.categories.length }
}
