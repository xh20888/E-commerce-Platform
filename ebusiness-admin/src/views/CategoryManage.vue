<template>
  <section class="admin-page">
    <header class="admin-page__header admin-page__header--split">
      <div>
        <h2>类型管理</h2>
        <p>维护商品类型；类型下仍有商品时不能删除。</p>
      </div>
      <el-button type="primary" @click="openCreate">新增类型</el-button>
    </header>

    <el-card shadow="never">
      <el-form :inline="true" :model="query" class="category-search">
        <el-form-item label="关键词">
          <el-input
            v-model="query.keyword"
            placeholder="类型名称 / 描述"
            clearable
            style="width: 240px"
            @keyup.enter="handleSearch"
            @clear="handleSearch"
          />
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
        empty-text="暂无商品类型"
      >
        <el-table-column prop="id" label="编号" width="80" align="center" />

        <el-table-column prop="name" label="类型名称" min-width="150" />

        <el-table-column label="类型描述" min-width="260">
          <template #default="{ row }">
            <span class="category-description">{{ row.description || '暂无描述' }}</span>
          </template>
        </el-table-column>

        <el-table-column label="商品数量" width="110" align="center">
          <template #default="{ row }">
            <span class="category-count">{{ row.productCount }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="createdAt" label="创建时间" min-width="180" />

        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="category-total">共 {{ total }} 个商品类型</div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="520px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="类型名称" prop="name">
          <el-input
            v-model="form.name"
            maxlength="20"
            show-word-limit
            placeholder="请输入类型名称"
          />
        </el-form-item>

        <el-form-item label="类型描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            maxlength="100"
            show-word-limit
            placeholder="请输入类型描述（选填）"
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
  createCategory,
  deleteCategory,
  getCategoryList,
  resetCategories,
  updateCategory
} from '@/api/category'

const query = reactive({ keyword: '' })
const list = ref([])
const total = ref(0)
const loading = ref(false)

const dialogVisible = ref(false)
const dialogMode = ref('create')
const editingId = ref(null)
const submitting = ref(false)
const formRef = ref()
const form = reactive({
  name: '',
  description: ''
})

const rules = {
  name: [
    { required: true, message: '请输入类型名称', trigger: 'blur' },
    { max: 20, message: '类型名称不能超过 20 个字符', trigger: 'blur' }
  ],
  description: [{ max: 100, message: '类型描述不能超过 100 个字符', trigger: 'blur' }]
}

const dialogTitle = computed(() => (dialogMode.value === 'create' ? '新增类型' : '编辑类型'))

async function fetchList() {
  loading.value = true
  try {
    const result = await getCategoryList({ keyword: query.keyword })
    list.value = result.list
    total.value = result.total
  } catch (error) {
    ElMessage.error(error.message || '商品类型加载失败')
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  fetchList()
}

function handleReset() {
  query.keyword = ''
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
  form.name = row?.name ?? ''
  form.description = row?.description ?? ''
  dialogVisible.value = true
  await nextTick()
  formRef.value?.clearValidate()
}

function openCreate() {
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
    const payload = { name: form.name, description: form.description }
    if (dialogMode.value === 'create') {
      await createCategory(payload)
    } else {
      await updateCategory(editingId.value, payload)
    }

    ElMessage.success(dialogMode.value === 'create' ? '商品类型已新增' : '商品类型已更新')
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
    `确定删除商品类型「${row.name}」吗？`,
    '删除商品类型',
    '删除',
    'warning'
  )
  if (!confirmed) return

  try {
    await deleteCategory(row.id)
    ElMessage.success('商品类型已删除')
    await fetchList()
  } catch (error) {
    ElMessage.error(error.message || '删除失败')
  }
}

async function handleRestore() {
  const confirmed = await confirmAction(
    '确定恢复初始商品类型数据吗？当前对商品类型的修改会被覆盖。',
    '恢复演示数据',
    '恢复',
    'warning'
  )
  if (!confirmed) return

  try {
    await resetCategories()
    ElMessage.success('演示数据已恢复')
    query.keyword = ''
    await fetchList()
  } catch (error) {
    ElMessage.error(error.message || '恢复失败')
  }
}

onMounted(fetchList)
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

.category-search {
  margin-bottom: 4px;
}

.category-description {
  display: -webkit-box;
  overflow: hidden;
  color: #606266;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.category-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 24px;
  padding: 0 8px;
  font-size: 13px;
  font-weight: 600;
  color: #409eff;
  background-color: #ecf5ff;
  border-radius: 12px;
}

.category-total {
  margin-top: 14px;
  font-size: 13px;
  color: #909399;
  text-align: right;
}
</style>
