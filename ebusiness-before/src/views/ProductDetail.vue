<template>
  <section>
    <h2 class="page-title">商品详情</h2>
    <p class="detail-hint">当前商品 ID：{{ $route.params.id }}</p>
    <EmptyState description="商品详情将在阶段 3 实现。" />
  </section>
</template>

<style scoped>
.detail-hint {
  margin: -8px 0 16px;
  font-size: 13px;
  color: #909399;
}
</style>
