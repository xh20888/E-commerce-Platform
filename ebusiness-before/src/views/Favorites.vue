<template>
  <section>
    <div class="page-heading"><div><div class="eyebrow">YOUR WISHLIST</div><h1>我的收藏</h1><p>把每一次心动，认真留存。</p></div><span class="text-link">{{ products.length }} ITEMS SAVED</span></div>
    <div v-if="products.length" class="product-grid"><ProductCard v-for="product in products" :key="product.id" :product="product" /></div>
    <div v-else class="empty-state glass-panel"><div class="empty-icon">♡</div><h3>还没有收藏商品</h3><p>遇到喜欢的商品时，点击爱心，就能把它留在这里。</p><router-link class="primary-button" to="/products">去发现喜欢 <span>↗</span></router-link></div>
  </section>
</template>
<script setup>
import { computed } from 'vue'
import ProductCard from '@/components/product/ProductCard.vue'
import { shop } from '@/store/shop'
const products = computed(() => shop.products.filter((item) => shop.favorites.includes(item.id)))
</script>
