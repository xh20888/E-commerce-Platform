<template>
  <section class="admin-page">
    <header class="admin-page__header">
      <h2>{{ title }}</h2>
      <p v-if="description">{{ description }}</p>
    </header>
    <el-card shadow="never">
      <el-empty description="页面骨架已创建，业务功能将在后续阶段实现。" />
    </el-card>
  </section>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  }
})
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
</style>
