<template>
  <el-card class="product-card" shadow="hover">
    <img
      v-if="product.image"
      class="product-card__image"
      :src="product.image"
      :alt="product.name"
    />
    <div class="product-card__body">
      <h3 class="product-card__name">{{ product.name }}</h3>
      <p class="product-card__price">￥{{ product.price }}</p>
    </div>
  </el-card>
</template>

<script setup>
defineProps({
  product: {
    type: Object,
    required: true
  }
})
</script>

<style scoped>
.product-card {
  overflow: hidden;
}

.product-card__image {
  display: block;
  width: 100%;
  height: 160px;
  object-fit: cover;
}

.product-card__body {
  padding: 12px 4px 4px;
}

.product-card__name {
  margin: 0 0 8px;
  overflow: hidden;
  font-size: 15px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-card__price {
  margin: 0;
  color: #f56c6c;
  font-weight: 600;
}
</style>
