<template>
  <div class="login-page">
    <el-card class="login-card" shadow="always">
      <h1>电商后台管理系统</h1>
      <p class="login-card__subtitle">管理员登录</p>
      <el-alert
        title="阶段 1 已建立登录页面骨架，登录逻辑将在阶段 2 实现。"
        type="info"
        :closable="false"
        show-icon
      />
    </el-card>
  </div>
</template>

<style scoped>
.login-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #e8f1ff 0%, #f5f7fa 55%, #e6fffb 100%);
}

.login-card {
  width: 420px;
  text-align: center;
}

.login-card h1 {
  margin: 0 0 8px;
  font-size: 24px;
}

.login-card__subtitle {
  margin: 0 0 24px;
  color: #6b7280;
  text-align: center;
}
</style>
