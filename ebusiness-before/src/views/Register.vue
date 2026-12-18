<template>
  <div class="auth-page">
    <el-card class="auth-card" shadow="always">
      <h2>用户注册</h2>
      <p>阶段 1 已建立注册页面骨架，注册逻辑将在阶段 4 实现。</p>
      <el-alert
        title="后续将接入注册表单和数据校验。"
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
