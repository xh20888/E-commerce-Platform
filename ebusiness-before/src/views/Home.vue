<template>
  <section class="home-page">
    <div class="home-hero">
      <p class="home-hero__eyebrow">Vue 3 电子商务项目</p>
      <h1>电子商务商城</h1>
      <p class="home-hero__description">
        商品浏览、购物车、订单管理等功能将在后续阶段逐步实现。
      </p>
      <el-button type="primary" size="large" @click="$router.push('/products')">
        浏览商品
      </el-button>
    </div>
    <el-card shadow="never">
      <el-empty description="首页商品推荐将在阶段 3 实现" />
    </el-card>
  </section>
</template>

<style scoped>
.home-hero {
  padding: 40px;
  margin-bottom: 24px;
  text-align: center;
  background: linear-gradient(135deg, #ecf5ff 0%, #f7f8fa 60%, #e6fffb 100%);
  border-radius: 8px;
}

.home-hero__eyebrow {
  margin: 0 0 12px;
  font-size: 14px;
  color: #409eff;
}

.home-hero h1 {
  margin: 0 0 12px;
  font-size: 34px;
}

.home-hero__description {
  margin: 0 0 24px;
  color: #6b7280;
}
</style>
