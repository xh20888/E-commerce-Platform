<template>
  <section class="admin-page">
    <header class="admin-page__header admin-page__header--split">
      <div>
        <h2>商品管理</h2>
        <p>查询、新增、修改和删除商品，支持按商品类型与上架状态筛选。</p>
      </div>
      <el-button type="primary" @click="openCreate">新增商品</el-button>
    </header>

    <el-card shadow="never">
      <el-alert
        v-if="categoryOptions.length === 0 && !categoryLoading"
        title="暂无商品类型，请先到类型管理中添加类型后再新增商品。"
        type="warning"
        :closable="false"
        show-icon
        class="product-alert"
      />

      <el-form :inline="true" :model="query" class="product-search">
        <el-form-item label="关键词">
          <el-input
            v-model="query.keyword"
            placeholder="商品名称 / 描述 / 类型"
            clearable
            style="width: 230px"
            @keyup.enter="handleSearch"
            @clear="handleSearch"
          />
        </el-form-item>

        <el-form-item label="商品类型">
          <el-select
            v-model="query.categoryId"
            placeholder="全部类型"
            clearable
            style="width: 150px"
            @change="handleSearch"
          >
            <el-option
              v-for="item in categoryOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="状态">
          <el-select
            v-model="query.status"
            placeholder="全部状态"
            clearable
            style="width: 120px"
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
        empty-text="暂无商品数据"
      >
        <el-table-column prop="id" label="编号" width="80" align="center" />

        <el-table-column label="商品" min-width="230">
          <template #default="{ row }">
            <div class="product-name">{{ row.name }}</div>
            <div class="product-description">{{ row.description || '暂无描述' }}</div>
          </template>
        </el-table-column>

        <el-table-column prop="categoryName" label="商品类型" min-width="120" />

        <el-table-column label="价格" width="110" align="right">
          <template #default="{ row }">￥{{ formatAmount(row.price) }}</template>
        </el-table-column>

        <el-table-column label="库存" width="90" align="center">
          <template #default="{ row }">
            <span :class="{ 'product-stock--low': row.stock <= 10 }">{{ row.stock }}</span>
          </template>
        </el-table-column>

        <el-table-column label="状态" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 'on' ? 'success' : 'info'">
              {{ row.status === 'on' ? '上架' : '下架' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="createdAt" label="创建时间" min-width="170" />

        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="product-pagination">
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

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="商品名称" prop="name">
          <el-input
            v-model="form.name"
            maxlength="60"
            show-word-limit
            placeholder="请输入商品名称"
          />
        </el-form-item>

        <el-form-item label="商品类型" prop="categoryId">
          <el-select v-model="form.categoryId" placeholder="请选择商品类型" style="width: 100%">
            <el-option
              v-for="item in categoryOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="商品价格" prop="price">
          <el-input-number
            v-model="form.price"
            :min="0"
            :max="999999"
            :precision="2"
            :step="1"
            controls-position="right"
            style="width: 200px"
          />
          <span class="form-unit">元</span>
        </el-form-item>

        <el-form-item label="库存数量" prop="stock">
          <el-input-number
            v-model="form.stock"
            :min="0"
            :max="999999"
            :precision="0"
            :step="1"
            controls-position="right"
            style="width: 200px"
          />
          <span class="form-unit">件</span>
        </el-form-item>

        <el-form-item label="上架状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio-button value="on">上架</el-radio-button>
            <el-radio-button value="off">下架</el-radio-button>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="商品描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            maxlength="200"
            show-word-limit
            placeholder="请输入商品描述（选填）"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitForm">保存</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  createProduct,
  deleteProduct,
  getProductList,
  resetProducts,
  updateProduct
} from '@/api/product'
import { getCategoryOptions } from '@/api/category'
import { formatAmount } from '@/utils/format'

const STATUS_OPTIONS = [
  { value: 'on', label: '上架' },
  { value: 'off', label: '下架' }
]

const query = reactive({
  keyword: '',
  categoryId: '',
  status: '',
  page: 1,
  pageSize: 10
})
const list = ref([])
const total = ref(0)
const loading = ref(false)
const categoryOptions = ref([])
const categoryLoading = ref(false)
const statusOptions = STATUS_OPTIONS

const dialogVisible = ref(false)
const dialogMode = ref('create')
const editingId = ref(null)
const submitting = ref(false)
const formRef = ref()
const form = reactive({
  name: '',
  categoryId: '',
  price: 0,
  stock: 0,
  status: 'on',
  description: ''
})

const rules = {
  name: [
    { required: true, message: '请输入商品名称', trigger: 'blur' },
    { max: 60, message: '商品名称不能超过 60 个字符', trigger: 'blur' }
  ],
  categoryId: [{ required: true, message: '请选择商品类型', trigger: 'change' }],
  price: [{ required: true, message: '请输入商品价格', trigger: 'change' }],
  stock: [{ required: true, message: '请输入库存数量', trigger: 'change' }],
  status: [{ required: true, message: '请选择上架状态', trigger: 'change' }],
  description: [{ max: 200, message: '商品描述不能超过 200 个字符', trigger: 'blur' }]
}

const dialogTitle = computed(() => (dialogMode.value === 'create' ? '新增商品' : '编辑商品'))

async function fetchList() {
  loading.value = true
  try {
    const result = await getProductList({ ...query })
    list.value = result.list
    total.value = result.total
  } catch (error) {
    ElMessage.error(error.message || '商品加载失败')
  } finally {
    loading.value = false
  }
}

async function loadCategories() {
  categoryLoading.value = true
  try {
    categoryOptions.value = await getCategoryOptions()
  } catch (error) {
    ElMessage.error(error.message || '商品类型加载失败')
  } finally {
    categoryLoading.value = false
  }
}

function handleSearch() {
  query.page = 1
  fetchList()
}

function handleReset() {
  query.keyword = ''
  query.categoryId = ''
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

async function openDialog(mode, row = null) {
  dialogMode.value = mode
  editingId.value = row?.id ?? null

  if (row) {
    form.name = row.name
    form.categoryId = row.categoryId
    form.price = Number(row.price)
    form.stock = Number(row.stock)
    form.status = row.status
    form.description = row.description || ''
  } else {
    form.name = ''
    form.categoryId = categoryOptions.value[0]?.id ?? ''
    form.price = 0
    form.stock = 0
    form.status = 'on'
    form.description = ''
  }

  dialogVisible.value = true
  await nextTick()
  formRef.value?.clearValidate()
}

function openCreate() {
  if (categoryOptions.value.length === 0) {
    ElMessage.warning('请先在类型管理中创建商品类型')
    return
  }
  openDialog('create')
}

function openEdit(row) {
  openDialog('edit', row)
}

async function submitForm() {
  if (submitting.value) return

  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    const payload = {
      name: form.name,
      categoryId: form.categoryId,
      price: form.price,
      stock: form.stock,
      status: form.status,
      description: form.description
    }

    if (dialogMode.value === 'create') {
      await createProduct(payload)
      query.page = 1
    } else {
      await updateProduct(editingId.value, payload)
    }

    ElMessage.success(dialogMode.value === 'create' ? '商品已新增' : '商品已更新')
    dialogVisible.value = false
    await fetchList()
  } catch (error) {
    ElMessage.error(error.message || '保存失败')
  } finally {
    submitting.value = false
  }
}

async function handleDelete(row) {
  const confirmed = await confirmAction(
    `确定删除商品「${row.name}」吗？删除后不可恢复。`,
    '删除商品',
    '删除',
    'warning'
  )
  if (!confirmed) return

  try {
    await deleteProduct(row.id)
    ElMessage.success('商品已删除')
    if (list.value.length === 1 && query.page > 1) query.page--
    await fetchList()
  } catch (error) {
    ElMessage.error(error.message || '删除失败')
  }
}

async function handleRestore() {
  const confirmed = await confirmAction(
    '确定恢复初始商品数据吗？当前对商品的修改会被覆盖。',
    '恢复演示数据',
    '恢复',
    'warning'
  )
  if (!confirmed) return

  try {
    await resetProducts()
    ElMessage.success('演示数据已恢复')
    query.keyword = ''
    query.categoryId = ''
    query.status = ''
    query.page = 1
    await fetchList()
  } catch (error) {
    ElMessage.error(error.message || '恢复失败')
  }
}

onMounted(() => {
  fetchList()
  loadCategories()
})
</script>

<style scoped>
.admin-page__header {
  margin-bottom: 16px;
}

.admin-page__header--split {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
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

.product-alert {
  margin-bottom: 16px;
}

.product-search {
  margin-bottom: 4px;
}

.product-name {
  overflow: hidden;
  font-weight: 500;
  color: #303133;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-description {
  display: -webkit-box;
  margin-top: 3px;
  overflow: hidden;
  font-size: 12px;
  line-height: 18px;
  color: #909399;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
}

.product-stock--low {
  font-weight: 600;
  color: #f56c6c;
}

.product-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.form-unit {
  margin-left: 8px;
  font-size: 13px;
  color: #909399;
}
</style>
