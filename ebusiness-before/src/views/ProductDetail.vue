<template>
  <section v-if="product">
    <div class="page-heading"><div><div class="eyebrow">PRODUCT DETAILS</div><h1>为喜欢，认真挑选。</h1></div><router-link class="text-link" to="/products">← 返回商品列表</router-link></div>
    <div class="detail-layout">
      <div class="detail-image glass-panel"><img :src="imageSrc" :alt="product.name" @error="imageFailed = true" /></div>
      <div class="detail-copy">
        <div class="eyebrow">{{ product.category }} · AURORA SELECT</div><h1>{{ product.name }}</h1><p class="lead">{{ product.subtitle }}</p>
        <div class="detail-price"><strong>{{ currency(product.price) }}</strong><del v-if="product.originalPrice > product.price">{{ currency(product.originalPrice) }}</del><span class="status-pill">{{ product.tag }}</span></div>
        <div class="rating-line">★★★★★ <span style="color:#4b6488;margin-left:7px">{{ product.rating }} · {{ product.reviews }} 条精选评价</span></div>
        <p class="detail-description">{{ product.description }}</p>
        <ul class="spec-list"><li v-for="spec in product.specs" :key="spec">✦ {{ spec }}</li></ul>
        <div class="buy-row"><div class="quantity-control"><button @click="quantity = Math.max(1,quantity-1)">−</button><span>{{ quantity }}</span><button @click="quantity = Math.min(99,quantity+1)">＋</button></div><button class="primary-button" @click="add">加入购物车 <span>↗</span></button><button class="secondary-button" @click="toggleFavorite(product.id)">{{ isFavorite(product.id) ? '♥ 已收藏' : '♡ 收藏' }}</button></div>
        <p v-if="notice" class="detail-description" style="margin-top:16px;color:#a8f4df">{{ notice }}</p>
      </div>
    </div>
  </section>
  <section v-else class="empty-state glass-panel"><div class="empty-icon">?</div><h3>商品不存在</h3><p>这件商品可能已下架，去列表看看其他精选好物吧。</p><router-link class="primary-button" to="/products">返回商品列表</router-link></section>
</template>
<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { productById, addToCart, isFavorite, toggleFavorite, currency } from '@/store/shop'
const route = useRoute()
const product = computed(() => productById(route.params.id))
const quantity = ref(1)
const notice = ref('')
const imageFailed = ref(false)
const imageSrc = computed(() => {
  const image = product.value?.image
  return image && !imageFailed.value ? image : '/product-fallback.svg'
})
watch(() => route.params.id, () => { quantity.value = 1; notice.value = ''; imageFailed.value = false })
watch(() => product.value?.image, () => { imageFailed.value = false })
function add() { if (!product.value) return; addToCart(product.value.id, quantity.value); notice.value = `已将 ${quantity.value} 件商品加入购物车。` }
</script>
