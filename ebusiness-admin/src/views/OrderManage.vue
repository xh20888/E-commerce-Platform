<template>
  <section class="admin-page">
    <header class="admin-page__header">
      <h2>订单管理</h2>
      <p>查看订单列表，支持按订单号、买家、状态查询，以及订单发货和删除。</p>
    </header>

    <el-card shadow="never">
      <el-form :inline="true" :model="query" class="order-search">
        <el-form-item label="关键词">
          <el-input
            v-model="query.keyword"
            placeholder="订单号 / 买家 / 手机号 / 商品"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item label="状态">
          <el-select
            v-model="query.status"
            placeholder="全部状态"
            clearable
            style="width: 140px"
            @change="handleSearch"
          >
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button text type="primary" @click="handleRestore">恢复演示数据</el-button>
        </el-form-item>
      </el-form>

      <el-table
        v-loading="loading"
        :data="list"
        row-key="id"
        border
        stripe
        empty-text="暂无订单数据"
      >
        <el-table-column prop="orderNo" label="订单号" min-width="170">
          <template #default="{ row }">
            <el-link type="primary" @click="openDetail(row)">{{ row.orderNo }}</el-link>
          </template>
        </el-table-column>

        <el-table-column label="买家" min-width="130">
          <template #default="{ row }">
            <div>{{ row.buyer }}</div>
            <div class="order-sub">{{ row.phone }}</div>
          </template>
        </el-table-column>

        <el-table-column label="商品" min-width="200">
          <template #default="{ row }">
            <div class="order-products">
              <span class="order-product-name">{{ row.items[0]?.productName || '-' }}</span>
              <span class="order-sub">共 {{ row.items.reduce((sum, item) => sum + item.quantity, 0) }} 件</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="订单金额" width="110" align="right">
          <template #default="{ row }">￥{{ formatAmount(row.totalAmount) }}</template>
        </el-table-column>

        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatus(row.status).type">{{ getStatus(row.status).label }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="createdAt" label="下单时间" min-width="170" />

        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">查看</el-button>
            <el-button v-if="row.status === 'paid'" link type="success" @click="handleShip(row)"> 发货 </el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="order-pagination">
        <el-pagination
          :current-page="query.page"
          :page-size="query.pageSize"
          :page-sizes="[5, 10, 20]"
          :total="total"
          layout="total, sizes, prev, pager, next"
          background
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <el-dialog v-model="detailVisible" title="订单详情" width="760px">
      <div v-loading="detailLoading" class="order-detail">
        <template v-if="detail">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="订单号">{{ detail.orderNo }}</el-descriptions-item>
            <el-descriptions-item label="订单状态">
              <el-tag :type="getStatus(detail.status).type">{{ getStatus(detail.status).label }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="买家">{{ detail.buyer }}</el-descriptions-item>
            <el-descriptions-item label="手机号">{{ detail.phone }}</el-descriptions-item>
            <el-descriptions-item label="支付方式">{{ detail.paymentMethod }}</el-descriptions-item>
            <el-descriptions-item label="下单时间">{{ detail.createdAt }}</el-descriptions-item>
            <el-descriptions-item label="收货地址" :span="2">{{ detail.address }}</el-descriptions-item>
            <el-descriptions-item label="备注" :span="2">{{ detail.remark || '无' }}</el-descriptions-item>
          </el-descriptions>

          <el-table :data="detail.items" border class="order-items">
            <el-table-column prop="productName" label="商品名称" />
            <el-table-column label="单价" width="110" align="right">
              <template #default="{ row }">￥{{ formatAmount(row.price) }}</template>
            </el-table-column>
            <el-table-column prop="quantity" label="数量" width="80" align="center" />
            <el-table-column label="小计" width="110" align="right">
              <template #default="{ row }"> ￥{{ formatAmount(row.price * row.quantity) }}</template>
            </el-table-column>
          </el-table>

          <div class="order-total">
            合计：<strong>￥{{ formatAmount(detail.totalAmount) }}</strong>
          </div>
        </template>
        <el-empty v-else-if="!detailLoading" description="订单不存在" />
      </div>

      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button v-if="detail && detail.status === 'paid'" type="primary" @click="handleDetailShip">
          发货
        </el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script>
const STATUS_MAP = {
  pending: { label: '待付款', type: 'warning' },
  paid: { label: '待发货', type: 'danger' },
  shipped: { label: '已发货', type: 'primary' },
  completed: { label: '已完成', type: 'success' },
  cancelled: { label: '已取消', type: 'info' }
}

const STATUS_OPTIONS = Object.entries(STATUS_MAP).map(([value, item]) => ({
  value,
  label: item.label
}))

const DEFAULT_ORDERS = [
  {
    id: 1,
    orderNo: 'DD202612230001',
    buyer: '张伟',
    phone: '13800138001',
    status: 'pending',
    paymentMethod: '微信支付',
    createdAt: '2026-12-23 09:20:15',
    address: '河北省石家庄市桥西区红旗大街 100 号',
    remark: '需要发票',
    totalAmount: 238.8,
    items: [
      { productId: 1, productName: '无线蓝牙耳机', price: 199, quantity: 1 },
      { productId: 4, productName: '手机支架', price: 19.9, quantity: 2 }
    ]
  },
  {
    id: 2,
    orderNo: 'DD202612230002',
    buyer: '李娜',
    phone: '13800138002',
    status: 'paid',
    paymentMethod: '支付宝',
    createdAt: '2026-12-23 08:45:30',
    address: '河北省石家庄市长安区中山东路 200 号',
    remark: '尽快发货',
    totalAmount: 368,
    items: [
      { productId: 2, productName: '机械键盘', price: 329, quantity: 1 },
      { productId: 11, productName: '鼠标垫', price: 39, quantity: 1 }
    ]
  },
  {
    id: 3,
    orderNo: 'DD202612230003',
    buyer: '王强',
    phone: '13800138003',
    status: 'paid',
    paymentMethod: '微信支付',
    createdAt: '2026-12-23 08:10:02',
    address: '河北省石家庄市裕华区槐安东路 300 号',
    remark: '',
    totalAmount: 899,
    items: [
      { productId: 3, productName: '24寸显示器', price: 899, quantity: 1 }
    ]
  },
  {
    id: 4,
    orderNo: 'DD202612220001',
    buyer: '赵敏',
    phone: '13800138004',
    status: 'shipped',
    paymentMethod: '支付宝',
    createdAt: '2026-12-22 21:35:48',
    address: '河北省保定市竞秀区朝阳北大街 400 号',
    remark: '周末送达',
    totalAmount: 159,
    items: [
      { productId: 5, productName: '双肩背包', price: 159, quantity: 1 }
    ]
  },
  {
    id: 5,
    orderNo: 'DD202612220002',
    buyer: '陈晨',
    phone: '13800138005',
    status: 'completed',
    paymentMethod: '微信支付',
    createdAt: '2026-12-22 20:12:11',
    address: '河北省邯郸市丛台区人民路 500 号',
    remark: '',
    totalAmount: 179,
    items: [
      { productId: 6, productName: '保温杯', price: 89, quantity: 1 },
      { productId: 12, productName: '咖啡杯', price: 45, quantity: 2 }
    ]
  },
  {
    id: 6,
    orderNo: 'DD202612220003',
    buyer: '刘洋',
    phone: '13800138006',
    status: 'paid',
    paymentMethod: '支付宝',
    createdAt: '2026-12-22 18:40:26',
    address: '河北省唐山市路南区新华道 600 号',
    remark: '请包装严实一点',
    totalAmount: 398,
    items: [
      { productId: 7, productName: '蓝牙音箱', price: 269, quantity: 1 },
      { productId: 8, productName: '充电宝', price: 129, quantity: 1 }
    ]
  },
  {
    id: 7,
    orderNo: 'DD202612220004',
    buyer: '周婷',
    phone: '13800138007',
    status: 'cancelled',
    paymentMethod: '微信支付',
    createdAt: '2026-12-22 15:22:05',
    address: '河北省石家庄市新华区和平西路 700 号',
    remark: '买家取消',
    totalAmount: 599,
    items: [
      { productId: 9, productName: '智能手表', price: 599, quantity: 1 }
    ]
  },
  {
    id: 8,
    orderNo: 'DD202612210001',
    buyer: '吴昊',
    phone: '13800138008',
    status: 'shipped',
    paymentMethod: '支付宝',
    createdAt: '2026-12-21 19:05:36',
    address: '河北省石家庄市桥西区中山路 800 号',
    remark: '',
    totalAmount: 428,
    items: [
      { productId: 10, productName: '无线鼠标', price: 99, quantity: 1 },
      { productId: 2, productName: '机械键盘', price: 329, quantity: 1 }
    ]
  },
  {
    id: 9,
    orderNo: 'DD202612210002',
    buyer: '徐静',
    phone: '13800138009',
    status: 'completed',
    paymentMethod: '微信支付',
    createdAt: '2026-12-21 14:30:52',
    address: '河北省沧州市运河区解放路 900 号',
    remark: '',
    totalAmount: 59.7,
    items: [
      { productId: 4, productName: '手机支架', price: 19.9, quantity: 3 }
    ]
  },
  {
    id: 10,
    orderNo: 'DD202612210003',
    buyer: '孙磊',
    phone: '13800138010',
    status: 'paid',
    paymentMethod: '支付宝',
    createdAt: '2026-12-21 10:16:27',
    address: '河北省廊坊市广阳区新华路 1000 号',
    remark: '需要发票',
    totalAmount: 258,
    items: [
      { productId: 8, productName: '充电宝', price: 129, quantity: 2 }
    ]
  },
  {
    id: 11,
    orderNo: 'DD202612200001',
    buyer: '马超',
    phone: '13800138011',
    status: 'pending',
    paymentMethod: '微信支付',
    createdAt: '2026-12-20 22:08:19',
    address: '河北省石家庄市长安区体育北大街 1100 号',
    remark: '',
    totalAmount: 1098,
    items: [
      { productId: 3, productName: '24寸显示器', price: 899, quantity: 1 },
      { productId: 1, productName: '无线蓝牙耳机', price: 199, quantity: 1 }
    ]
  },
  {
    id: 12,
    orderNo: 'DD202612200002',
    buyer: '朱琳',
    phone: '13800138012',
    status: 'shipped',
    paymentMethod: '支付宝',
    createdAt: '2026-12-20 16:44:03',
    address: '河北省衡水市桃城区人民路 1200 号',
    remark: '',
    totalAmount: 248,
    items: [
      { productId: 5, productName: '双肩背包', price: 159, quantity: 1 },
      { productId: 6, productName: '保温杯', price: 89, quantity: 1 }
    ]
  },
  {
    id: 13,
    orderNo: 'DD202612190001',
    buyer: '胡军',
    phone: '13800138013',
    status: 'completed',
    paymentMethod: '微信支付',
    createdAt: '2026-12-19 13:25:41',
    address: '河北省邢台市襄都区中兴路 1300 号',
    remark: '',
    totalAmount: 717,
    items: [
      { productId: 9, productName: '智能手表', price: 599, quantity: 1 },
      { productId: 13, productName: '表带', price: 59, quantity: 2 }
    ]
  },
  {
    id: 14,
    orderNo: 'DD202612190002',
    buyer: '郭雪',
    phone: '13800138014',
    status: 'cancelled',
    paymentMethod: '支付宝',
    createdAt: '2026-12-19 09:50:12',
    address: '河北省张家口市桥东区胜利路 1400 号',
    remark: '超时未支付',
    totalAmount: 269,
    items: [
      { productId: 7, productName: '蓝牙音箱', price: 269, quantity: 1 }
    ]
  }
]

const MOCK_DELAY = 150
const STORAGE_KEY = 'ebusiness-admin-orders-v1'

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function mockResolve(value) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(clone(value)), MOCK_DELAY)
  })
}

function readOrders() {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw) {
    try {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    } catch {}
  }
  const defaults = clone(DEFAULT_ORDERS)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults))
  return defaults
}

function writeOrders(orders) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
}

function queryOrders(params = {}) {
  const { keyword = '', status = '', page = 1, pageSize = 5 } = params
  const text = keyword.trim().toLowerCase()
  let orders = readOrders()

  if (status) {
    orders = orders.filter((order) => order.status === status)
  }

  if (text) {
    orders = orders.filter((order) => {
      const matchOrderNo = order.orderNo.toLowerCase().includes(text)
      const matchBuyer = order.buyer.toLowerCase().includes(text)
      const matchPhone = order.phone.includes(text)
      const matchProduct = order.items.some((item) => item.productName.toLowerCase().includes(text))
      return matchOrderNo || matchBuyer || matchPhone || matchProduct
    })
  }

  orders = [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const total = orders.length
  const start = (page - 1) * pageSize
  return mockResolve({ list: orders.slice(start, start + pageSize), total, page, pageSize })
}

function getOrder(id) {
  return mockResolve(readOrders().find((order) => String(order.id) === String(id)) || null)
}

function shipOrder(id) {
  const orders = readOrders()
  const index = orders.findIndex((order) => String(order.id) === String(id))
  if (index === -1) return Promise.reject(new Error('订单不存在'))
  if (orders[index].status === 'paid') {
    orders[index] = { ...orders[index], status: 'shipped' }
    writeOrders(orders)
    return mockResolve(orders[index])
  }
  return Promise.reject(new Error('只有待发货订单可以发货'))
}

function deleteOrder(id) {
  const orders = readOrders()
  const next = orders.filter((order) => String(order.id) !== String(id))
  if (next.length === orders.length) return Promise.reject(new Error('订单不存在'))
  writeOrders(next)
  return mockResolve({ id })
}

function resetOrders() {
  const defaults = clone(DEFAULT_ORDERS)
  writeOrders(defaults)
  return mockResolve({ total: defaults.length })
}
</script>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const query = reactive({ keyword: '', status: '', page: 1, pageSize: 5 })
const list = ref([])
const total = ref(0)
const loading = ref(false)
const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = ref(null)
const statusOptions = STATUS_OPTIONS

function getStatus(status) {
  return STATUS_MAP[status] || { label: '未知状态', type: 'info' }
}

function formatAmount(amount) {
  return Number(amount || 0).toFixed(2)
}

async function fetchList() {
  loading.value = true
  try {
    const result = await queryOrders({ ...query })
    list.value = result.list
    total.value = result.total
  } catch (error) {
    ElMessage.error(error.message || '订单加载失败')
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  query.page = 1
  fetchList()
}

function handleReset() {
  query.keyword = ''
  query.status = ''
  query.page = 1
  fetchList()
}

function handlePageChange(page) {
  query.page = page
  fetchList()
}

function handleSizeChange(size) {
  query.pageSize = size
  query.page = 1
  fetchList()
}

async function confirmAction(message, title, confirmButtonText, type = 'warning') {
  try {
    await ElMessageBox.confirm(message, title, {
      confirmButtonText,
      cancelButtonText: '取消',
      type
    })
    return true
  } catch {
    return false
  }
}

async function openDetail(row) {
  detailVisible.value = true
  detail.value = null
  detailLoading.value = true
  try {
    detail.value = await getOrder(row.id)
  } catch (error) {
    ElMessage.error(error.message || '订单详情加载失败')
  } finally {
    detailLoading.value = false
  }
}

async function handleShip(row) {
  if (await confirmAction(`确认将订单 ${row.orderNo} 发货吗？`, '订单发货', '发货', 'info')) {
    try {
      await shipOrder(row.id)
      ElMessage.success('发货成功')
      if (detail.value && String(detail.value.id) === String(row.id)) {
        detail.value = await getOrder(row.id)
      }
      await fetchList()
    } catch (error) {
      ElMessage.error(error.message || '发货失败')
    }
  }
}

function handleDetailShip() {
  if (detail.value) handleShip(detail.value)
}

async function handleDelete(row) {
  if (await confirmAction(`确定删除订单 ${row.orderNo} 吗？删除后不可恢复。`, '删除订单', '删除', 'warning')) {
    try {
      await deleteOrder(row.id)
      ElMessage.success('订单已删除')
      if (detail.value && String(detail.value.id) === String(row.id)) {
        detailVisible.value = false
        detail.value = null
      }
      if (list.value.length === 1 && query.page > 1) query.page--
      await fetchList()
    } catch (error) {
      ElMessage.error(error.message || '删除失败')
    }
  }
}

async function handleRestore() {
  if (await confirmAction('确定恢复初始演示数据吗？当前对订单的修改会被覆盖。', '恢复演示数据', '恢复', 'warning')) {
    try {
      await resetOrders()
      ElMessage.success('演示数据已恢复')
      query.keyword = ''
      query.status = ''
      query.page = 1
      await fetchList()
    } catch (error) {
      ElMessage.error(error.message || '恢复失败')
    }
  }
}

onMounted(fetchList)
</script>

<style scoped>
.admin-page__header {
  margin-bottom: 16px;
}

.admin-page__header h2 {
  margin: 0 0 8px;
  font-size: 20px;
}

.admin-page__header p {
  margin: 0;
  font-size: 14px;
  color: #6b7280;
}

.order-search {
  margin-bottom: 4px;
}

.order-sub {
  margin-top: 2px;
  font-size: 12px;
  color: #909399;
}

.order-products {
  display: flex;
  flex-direction: column;
}

.order-product-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.order-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.order-detail {
  min-height: 200px;
}

.order-items {
  margin-top: 16px;
}

.order-total {
  margin-top: 12px;
  font-size: 14px;
  text-align: right;
}

.order-total strong {
  font-size: 18px;
  color: #f56c6c;
}
</style>
