<template>
  <section>
    <div class="page-heading"><div><div class="eyebrow">THE AURORA EDIT</div><h1>探索精选好物</h1><p>用设计与灵感，点亮平凡日常。</p></div><span class="text-link">CURATED OBJECTS · 2026</span></div>
    <div class="listing-layout">
      <aside class="filter-panel glass-panel">
        <div style="display:flex;align-items:center;justify-content:space-between"><h3>筛选商品</h3><button class="filter-clear" @click="clearFilters">重置</button></div>
        <div class="filter-group"><label>商品分类</label><label v-for="category in categories" :key="category" class="filter-option" :class="{active: selectedCategory===category}"><span>{{ category }}</span><input v-model="selectedCategory" type="radio" :value="category" /></label></div>
        <div class="filter-group"><label>价格区间</label><label v-for="range in ranges" :key="range.label" class="filter-option" :class="{active:selectedRange===range.label}"><span>{{ range.label }}</span><input v-model="selectedRange" type="radio" :value="range.label" /></label></div>
      </aside>
      <div class="listing-main">
        <div class="listing-toolbar"><label class="search-box"><span>⌕</span><input v-model.trim="keyword" placeholder="搜索商品名称或灵感关键词" /></label><select v-model="sortBy" class="select-control" aria-label="排序方式"><option value="default">推荐排序</option><option value="price-asc">价格从低到高</option><option value="price-desc">价格从高到低</option><option value="rating">好评优先</option></select></div>
        <p class="result-count">共找到 <strong>{{ filteredProducts.length }}</strong> 件精选好物</p>
        <div v-if="filteredProducts.length" class="product-grid"><ProductCard v-for="product in filteredProducts" :key="product.id" :product="product" /></div>
        <div v-else class="empty-state glass-panel"><div class="empty-icon">⌕</div><h3>没有找到相关商品</h3><p>试试其他关键词或调整筛选条件。</p><button class="secondary-button" @click="clearFilters">清除筛选</button></div>
      </div>
    </div>
  </section>
</template>
<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import ProductCard from '@/components/product/ProductCard.vue'
import { shop } from '@/store/shop'
const route = useRoute()
const categories = computed(() => shop.categories)
const ranges = [{label:'全部价格',min:0,max:Infinity},{label:'¥0 - ¥199',min:0,max:199},{label:'¥200 - ¥599',min:200,max:599},{label:'¥600 以上',min:600,max:Infinity}]
const selectedCategory = ref(route.query.category || '')
const selectedRange = ref('全部价格')
const keyword = ref('')
const sortBy = ref('default')
watch(() => route.query.category, (value) => { selectedCategory.value = value || '' })
watch(categories, (list) => {
  if (selectedCategory.value && !list.includes(selectedCategory.value)) selectedCategory.value = ''
})
const filteredProducts = computed(() => {
  const range = ranges.find((item) => item.label === selectedRange.value) || ranges[0]
  const result = shop.products.filter((product) => (!selectedCategory.value || product.category === selectedCategory.value) && product.price >= range.min && product.price <= range.max && (!keyword.value || `${product.name} ${product.subtitle} ${product.category}`.toLowerCase().includes(keyword.value.toLowerCase())))
  if (sortBy.value === 'price-asc') result.sort((a,b) => a.price-b.price)
  if (sortBy.value === 'price-desc') result.sort((a,b) => b.price-a.price)
  if (sortBy.value === 'rating') result.sort((a,b) => b.rating-a.rating)
  return result
})
function clearFilters() { selectedCategory.value = ''; selectedRange.value = '全部价格'; keyword.value = ''; sortBy.value = 'default' }
</script>
