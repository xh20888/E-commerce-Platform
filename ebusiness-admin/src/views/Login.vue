<template>
  <div class="login-page">
    <el-card class="login-card" shadow="always">
      <div class="login-card__badge">ADMIN</div>
      <h1>电商后台管理系统</h1>
      <p class="login-card__subtitle">管理员登录</p>

      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" class="login-form">
        <el-form-item label="管理员账号" prop="username">
          <el-input
            v-model="form.username"
            placeholder="请输入管理员账号"
            autocomplete="username"
            @keyup.enter="handleLogin"
          />
        </el-form-item>

        <el-form-item label="登录密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            show-password
            placeholder="请输入登录密码"
            autocomplete="current-password"
            @keyup.enter="handleLogin"
          />
        </el-form-item>

        <el-button
          class="login-card__submit"
          type="primary"
          size="large"
          :loading="loading"
          @click="handleLogin"
        >
          登录后台
        </el-button>
      </el-form>

      <el-alert
        class="login-card__demo"
        title="演示账号：admin　密码：123456"
        description="本页面仅用于课程作业展示，登录状态保存在浏览器本地，不会连接真实后端。"
        type="info"
        :closable="false"
        show-icon
      />
    </el-card>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { login } from '@/api/auth'
import { saveSession } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const formRef = ref()
const loading = ref(false)

const form = reactive({
  username: 'admin',
  password: ''
})

const rules = {
  username: [{ required: true, message: '请输入管理员账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入登录密码', trigger: 'blur' }]
}

async function handleLogin() {
  if (loading.value) return

  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const session = await login({ ...form })
    saveSession(session)
    ElMessage.success('登录成功')

    const redirect =
      typeof route.query.redirect === 'string' &&
      route.query.redirect.startsWith('/') &&
      !route.query.redirect.startsWith('//')
        ? route.query.redirect
        : '/products'

    await router.replace(redirect)
  } catch (error) {
    ElMessage.error(error.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 32px 16px;
  overflow: hidden;
  background:
    radial-gradient(circle at 18% 16%, rgba(64, 158, 255, 0.2), transparent 32%),
    radial-gradient(circle at 82% 82%, rgba(103, 194, 58, 0.14), transparent 30%),
    linear-gradient(135deg, #e8f1ff 0%, #f5f7fa 55%, #e6fffb 100%);
}

.login-page::before,
.login-page::after {
  position: absolute;
  content: '';
  border-radius: 50%;
  filter: blur(2px);
  pointer-events: none;
}

.login-page::before {
  top: -90px;
  right: 8%;
  width: 260px;
  height: 260px;
  background: rgba(255, 255, 255, 0.55);
}

.login-page::after {
  bottom: -120px;
  left: 6%;
  width: 320px;
  height: 320px;
  background: rgba(255, 255, 255, 0.4);
}

.login-card {
  position: relative;
  z-index: 1;
  width: 430px;
  border: none;
  border-radius: 16px;
  box-shadow: 0 18px 48px rgba(31, 58, 101, 0.14);
}

.login-card :deep(.el-card__body) {
  padding: 36px 36px 30px;
}

.login-card__badge {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  margin-bottom: 16px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1.5px;
  color: #409eff;
  background-color: #ecf5ff;
  border: 1px solid #b3d8ff;
  border-radius: 12px;
}

.login-card h1 {
  margin: 0 0 8px;
  font-size: 24px;
  font-weight: 700;
  color: #1f2d3d;
}

.login-card__subtitle {
  margin: 0 0 26px;
  color: #6b7280;
}

.login-form :deep(.el-form-item__label) {
  color: #4b5563;
  font-weight: 500;
}

.login-form :deep(.el-form-item) {
  margin-bottom: 20px;
}

.login-card__submit {
  width: 100%;
  margin-top: 4px;
}

.login-card__demo {
  margin-top: 24px;
}

.login-card__demo :deep(.el-alert__description) {
  margin: 6px 0 0;
  line-height: 1.6;
}
</style>
