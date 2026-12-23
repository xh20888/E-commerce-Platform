import { reactive, computed } from 'vue'

const STORAGE_KEY = 'aurora-store-v1'

const catalog = [
  { id: 'p1001', name: '沉浸式无线头戴耳机', subtitle: '静谧聆听 · 细节入声', category: '数码科技', price: 699, originalPrice: 899, rating: 4.9, reviews: 328, tag: '人气 TOP 1', color: 'violet', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1100&q=85', description: '轻盈贴合的耳罩设计，搭配主动降噪与细腻声场，让通勤、工作与独处时刻都拥有自己的声音空间。', specs: ['主动降噪', '40 小时续航', '蓝牙 5.3', '轻量化头梁'] },
  { id: 'p1002', name: '极简轻奢腕表', subtitle: '时间有形 · 风格自成', category: '生活美学', price: 529, originalPrice: 699, rating: 4.8, reviews: 186, tag: '限时优惠', color: 'amber', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1100&q=85', description: '简洁表盘与细腻金属质感相遇，搭配日常穿搭轻松切换不同场合。', specs: ['精钢表壳', '防水设计', '耐磨镜面', '可调节表带'] },
  { id: 'p1003', name: '城市漫游复古运动鞋', subtitle: '轻弹脚感 · 随心出发', category: '潮流穿搭', price: 459, originalPrice: 599, rating: 4.9, reviews: 412, tag: '新品上市', color: 'rose', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1100&q=85', description: '从街头到日常通勤，一双鞋陪你自在探索。柔软缓震中底带来轻快脚感。', specs: ['缓震中底', '透气鞋面', '耐磨外底', '多尺码可选'] },
  { id: 'p1004', name: '柔雾质感通勤手袋', subtitle: '收纳有序 · 从容出行', category: '潮流穿搭', price: 389, originalPrice: 499, rating: 4.7, reviews: 154, tag: '精选好物', color: 'peach', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1100&q=85', description: '柔和轮廓与实用分区兼顾，轻松容纳日常随身物件，让出行更从容。', specs: ['细腻仿皮材质', '多隔层收纳', '轻量肩带', '日常通勤尺寸'] },
  { id: 'p1005', name: '掌心微单复古相机', subtitle: '记录灵感 · 定格日常', category: '数码科技', price: 2199, originalPrice: 2499, rating: 4.9, reviews: 97, tag: '创作者推荐', color: 'blue', image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1100&q=85', description: '复古外形搭载便捷操控体验，为旅行与日常记录留住自然、真实的瞬间。', specs: ['高画质传感器', '复古直觉操作', '便携机身', '多种创意模式'] },
  { id: 'p1006', name: '云朵休闲单椅', subtitle: '柔软包裹 · 松弛片刻', category: '家居灵感', price: 899, originalPrice: 1199, rating: 4.8, reviews: 76, tag: '空间灵感', color: 'mint', image: 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=1100&q=85', description: '柔和曲线与舒适坐感，为阅读角落、客厅或卧室增加一处放松的小天地。', specs: ['人体工学曲线', '高弹填充', '稳固椅脚', '易搭配配色'] },
  { id: 'p1007', name: '氛围感玻璃台灯', subtitle: '一盏暖光 · 点亮夜晚', category: '家居灵感', price: 269, originalPrice: 339, rating: 4.8, reviews: 208, tag: '氛围担当', color: 'amber', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1100&q=85', description: '柔和漫射光线与轻盈玻璃灯罩相结合，为夜晚营造安静温暖的氛围。', specs: ['柔光照明', '触控开关', '节能光源', '简约设计'] },
  { id: 'p1008', name: '手作陶瓷咖啡杯', subtitle: '慢一点 · 享受日常', category: '生活美学', price: 89, originalPrice: 129, rating: 4.9, reviews: 531, tag: '回购精选', color: 'cream', image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=1100&q=85', description: '手作质感釉面与温润杯型，适合一人份咖啡或茶饮，为日常增加一点仪式感。', specs: ['手作釉面', '舒适握持', '日常易清洁', '容量约 360ml'] }
]

function readSaved() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') } catch (_) { return {} }
}
const saved = typeof window !== 'undefined' ? readSaved() : {}

export const shop = reactive({
  products: catalog,
  cart: saved.cart || [],
  favorites: saved.favorites || [],
  orders: saved.orders || [],
  user: saved.user || null,
  profile: saved.profile || { name: '', phone: '', email: '', address: '' },
  lastOrderId: null
})

function persist() {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ cart: shop.cart, favorites: shop.favorites, orders: shop.orders, user: shop.user, profile: shop.profile }))
}

export const cartCount = computed(() => shop.cart.reduce((sum, item) => sum + item.quantity, 0))
export const cartTotal = computed(() => shop.cart.reduce((sum, item) => sum + productById(item.productId).price * item.quantity, 0))
export const favoriteCount = computed(() => shop.favorites.length)
export const productById = (id) => shop.products.find((item) => item.id === String(id))
export const cartProducts = computed(() => shop.cart.map((line) => ({ ...line, product: productById(line.productId) })).filter((line) => line.product))

export function addToCart(productId, quantity = 1) {
  const found = shop.cart.find((item) => item.productId === productId)
  if (found) found.quantity = Math.min(99, found.quantity + quantity)
  else shop.cart.push({ productId, quantity })
  persist()
}
export function setCartQuantity(productId, quantity) {
  if (quantity <= 0) shop.cart = shop.cart.filter((item) => item.productId !== productId)
  else { const found = shop.cart.find((item) => item.productId === productId); if (found) found.quantity = Math.min(99, quantity) }
  persist()
}
export function removeFromCart(productId) { shop.cart = shop.cart.filter((item) => item.productId !== productId); persist() }
export function toggleFavorite(productId) {
  const index = shop.favorites.indexOf(productId)
  if (index >= 0) shop.favorites.splice(index, 1)
  else shop.favorites.push(productId)
  persist()
}
export function isFavorite(productId) { return shop.favorites.includes(productId) }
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
export function currency(value) { return `¥${Number(value || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` }
