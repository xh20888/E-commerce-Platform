<template>
  <div class="auth-page">
    <el-card class="auth-card" shadow="always">
      <h2>用户登录</h2>
      <p>阶段 1 已建立登录页面骨架，登录逻辑将在阶段 4 实现。</p>
      <el-alert
        title="后续将接入用户账号和登录状态。"
        type="info"
        :closable="false"
        show-icon
      />
    </el-card>
  </div>
</template>

<style scoped>
.auth-page {
  display: flex;
  justify-content: center;
  padding: 48px 0;
}

.auth-card {
  width: 460px;
}

.auth-card h2 {
  margin: 0 0 12px;
}

.auth-card p {
  margin: 0 0 20px;
  color: #6b7280;
}
</style>
