<template>
  <article class="product-card glass-panel">
    <div class="product-media">
      <router-link :to="`/products/${product.id}`"><img :src="product.image" :alt="product.name" loading="lazy" @error="imageFailed = true" /><div v-if="imageFailed" class="image-fallback">AURORA<br /><small>OBJECTS OF DESIRE</small></div></router-link>
      <span v-if="product.tag" class="product-tag">{{ product.tag }}</span>
      <button class="favorite-button" :class="{ active: isFavorite(product.id) }" :aria-label="isFavorite(product.id) ? '取消收藏' : '加入收藏'" @click.stop="toggleFavorite(product.id)">{{ isFavorite(product.id) ? '♥' : '♡' }}</button>
    </div>
    <div class="product-info">
      <span class="product-category">{{ product.category }}</span>
      <router-link class="product-name" :to="`/products/${product.id}`">{{ product.name }}</router-link>
      <p class="product-subtitle">{{ product.subtitle }}</p>
      <div class="product-bottom"><div><strong>{{ currency(product.price) }}</strong><del v-if="product.originalPrice > product.price">{{ currency(product.originalPrice) }}</del></div><button class="quick-add" aria-label="加入购物车" @click="addToCart(product.id)">＋</button></div>
    </div>
  </article>
</template>
<script setup>
import { ref } from 'vue'
import { addToCart, toggleFavorite, isFavorite, currency } from '@/store/shop'
defineProps({ product: { type: Object, required: true } })
const imageFailed = ref(false)
</script>
