<template>
  <section>
    <div class="hero glass-panel">
      <div class="hero-copy">
        <div class="eyebrow">A LITTLE MORE INSPIRATION</div>
        <h1>让日常好物<br />成为生活的 <em>高光</em></h1>
        <p>从设计感单品到提升幸福感的小物件。精选每一份灵感，让喜欢的东西，刚好来到你身边。</p>
        <div class="hero-actions"><router-link class="primary-button" to="/products">探索精选好物 <span>↗</span></router-link><router-link class="text-link" to="/products">发现本周上新 <span>→</span></router-link></div>
        <div class="hero-note"><strong>08</strong> CURATED COLLECTIONS <span style="margin:0 10px;color:#8f91ae">·</span> MADE FOR EVERYDAY</div>
      </div>
      <div class="hero-art">
        <div class="hero-orb"></div>
        <img class="hero-product" :src="heroProduct.image" :alt="heroProduct.name" />
        <div class="hero-glass-label"><small>EDITOR'S PICK / 01</small><strong>{{ heroProduct.name }}</strong></div>
      </div>
    </div>

    <div class="value-strip">
      <div class="value-item"><span class="value-icon">✧</span><div><strong>甄选好物</strong><small>精选品质与设计</small></div></div>
      <div class="value-item"><span class="value-icon">◈</span><div><strong>安心购物</strong><small>清晰订单与服务</small></div></div>
      <div class="value-item"><span class="value-icon">⌁</span><div><strong>灵感上新</strong><small>发现生活新提案</small></div></div>
      <div class="value-item"><span class="value-icon">♡</span><div><strong>收藏喜欢</strong><small>把心动留在这里</small></div></div>
    </div>

    <section class="section-block">
      <div class="section-head"><div><div class="eyebrow">SHOP BY MOOD</div><h2>从灵感开始探索</h2><p>找到适合此刻的生活灵感。</p></div><router-link class="text-link" to="/products">全部分类 <span>→</span></router-link></div>
      <div class="category-grid">
        <router-link v-for="(item,index) in categories" :key="item.name" class="category-tile glass-panel" :to="{ path:'/products', query:{ category:item.name } }"><span>0{{ index + 1 }} / COLLECTION</span><strong>{{ item.name }}</strong><em>{{ item.symbol }}</em></router-link>
      </div>
    </section>

    <section class="section-block">
      <div class="section-head"><div><div class="eyebrow">CURATED FOR YOU</div><h2>本周人气精选</h2><p>那些值得被认真挑选的日常好物。</p></div><router-link class="text-link" to="/products">浏览全部商品 <span>→</span></router-link></div>
      <div class="product-grid"><ProductCard v-for="product in featured" :key="product.id" :product="product" /></div>
    </section>
    <section class="newsletter glass-panel"><div><div class="eyebrow">STAY INSPIRED</div><h2>把灵感，留在下一次打开。</h2><p>收藏你的心动好物，在订单与个人中心继续探索。</p></div><router-link class="secondary-button" to="/register">加入 AURORA <span>↗</span></router-link></section>
  </section>
</template>
<script setup>
import { computed } from 'vue'
import ProductCard from '@/components/product/ProductCard.vue'
import { shop } from '@/store/shop'
const heroProduct = computed(() => shop.products[0])
const featured = computed(() => shop.products.slice(0, 4))
const categories = [
  { name: '数码科技', symbol: '⌘' }, { name: '潮流穿搭', symbol: '✳' }, { name: '家居灵感', symbol: '⌂' }, { name: '生活美学', symbol: '✧' }
]
</script>
<style scoped>
.newsletter { display:flex; align-items:center; justify-content:space-between; gap:20px; padding:30px 34px; margin-top:8px; background:linear-gradient(110deg,rgba(171,154,255,.16),rgba(255,255,255,.55)); }
.newsletter h2 { margin:10px 0 7px; font-size:22px; color:#213d62; }
.newsletter p { margin:0; color:#4b6488; font-size:12px; }
@media(max-width:600px){.newsletter{align-items:flex-start;flex-direction:column;padding:24px}.newsletter h2{font-size:19px}}
</style>
