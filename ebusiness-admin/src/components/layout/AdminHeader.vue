<template>
  <div class="admin-header">
    <span class="admin-header__title">电子商务后台管理系统</span>

    <el-dropdown trigger="click" @command="handleCommand">
      <button class="admin-header__trigger" type="button">
        <span class="admin-header__avatar">{{ avatarText }}</span>
        <span class="admin-header__name">{{ displayName }}</span>
        <span class="admin-header__arrow">⌄</span>
      </button>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="logout">退出登录</el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { logout } from '@/api/auth'
import { authState, clearSession } from '@/stores/auth'

const router = useRouter()

const displayName = computed(() => authState.user?.name || '管理员')
const avatarText = computed(() =>
  String(authState.user?.username || 'admin').slice(0, 1).toUpperCase()
)

async function handleCommand(command) {
  if (command !== 'logout') return

  try {
    await ElMessageBox.confirm('确定退出当前管理员账号吗？', '退出登录', {
      confirmButtonText: '退出',
      cancelButtonText: '取消',
      type: 'warning'
    })
  } catch {
    return
  }

  try {
    await logout()
  } catch {
    // 演示环境即使接口异常也清空本地登录状态
  }

  clearSession()
  ElMessage.success('已退出登录')
  await router.replace('/login')
}
</script>

<style scoped>
.admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.admin-header__title {
  font-size: 16px;
  font-weight: 600;
}

.admin-header__trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 6px;
  font: inherit;
  color: #374151;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 6px;
}

.admin-header__trigger:hover {
  background-color: #f5f7fa;
}

.admin-header__avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  font-size: 13px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(135deg, #409eff, #337ecc);
  border-radius: 50%;
}

.admin-header__name {
  font-size: 14px;
  color: #4b5563;
}

.admin-header__arrow {
  font-size: 12px;
  color: #909399;
}
</style>
