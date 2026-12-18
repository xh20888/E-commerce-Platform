<template>
  <section>
    <h2 class="page-title">订单详情</h2>
    <p class="detail-hint">当前订单 ID：{{ $route.params.id }}</p>
    <EmptyState description="订单详情功能将在阶段 5 实现。" />
  </section>
</template>

<style scoped>
.detail-hint {
  margin: -8px 0 16px;
  font-size: 13px;
  color: #909399;
}
</style>
