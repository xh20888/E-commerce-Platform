<template>
  <section>
    <div class="page-heading"><div><div class="eyebrow">YOUR SELECTION</div><h1>购物车</h1><p>把喜欢的东西，放进下一段日常。</p></div><router-link class="text-link" to="/products">继续探索 <span>→</span></router-link></div>
    <div v-if="lines.length" class="cart-layout">
      <div class="cart-list glass-panel">
        <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:12px;border-bottom:1px solid rgba(255,255,255,.15)"><label class="filter-option" style="margin:0;gap:9px"><input v-model="selectAll" type="checkbox" /> 全选商品</label><span style="color:#c5c8dd;font-size:11px">{{ selectedIds.length }} 件已选</span></div>
        <div v-for="line in lines" :key="line.productId" class="cart-row">
          <input v-model="selectedIds" type="checkbox" :value="line.productId" :aria-label="`选择${line.product.name}`" />
          <router-link :to="`/products/${line.productId}`"><img :src="line.product.image" :alt="line.product.name" /></router-link>
          <div class="cart-product"><router-link :to="`/products/${line.productId}`"><strong>{{ line.product.name }}</strong></router-link><small>{{ line.product.category }} · {{ line.product.subtitle }}</small><button class="filter-clear" style="margin-top:8px" @click="removeFromCart(line.productId)">移出购物车</button></div>
          <div class="quantity-control"><button @click="setCartQuantity(line.productId,line.quantity-1)">−</button><span>{{ line.quantity }}</span><button @click="setCartQuantity(line.productId,line.quantity+1)">＋</button></div>
          <div class="cart-price">{{ currency(line.product.price * line.quantity) }}</div>
        </div>
      </div>
      <aside class="summary-card glass-panel"><h3>订单摘要</h3><div class="summary-line"><span>已选商品</span><span>{{ selectedQuantity }} 件</span></div><div class="summary-line"><span>商品金额</span><span>{{ currency(selectedTotal) }}</span></div><div class="summary-line"><span>配送费用</span><span style="color:#9af0de">免费</span></div><div class="summary-total"><span>合计</span><strong>{{ currency(selectedTotal) }}</strong></div><button class="primary-button" :disabled="!selectedIds.length" @click="checkout">前往结算 <span>↗</span></button><p style="color:#aeb4cf;font-size:10px;line-height:1.8;margin:14px 0 0">* 当前为前端演示商城，结算将创建本地模拟订单，不会产生真实支付。</p></aside>
    </div>
    <div v-else class="empty-state glass-panel"><div class="empty-icon">⌑</div><h3>购物车还是空的</h3><p>去逛逛，找到一件让日常更美好的小物吧。</p><router-link class="primary-button" to="/products">去探索好物 <span>↗</span></router-link></div>
  </section>
</template>
<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { cartProducts, removeFromCart, setCartQuantity, currency } from '@/store/shop'
const router = useRouter()
const lines = cartProducts
const selectedIds = ref(lines.value.map((item) => item.productId))
watch(lines, (value) => { selectedIds.value = selectedIds.value.filter((id) => value.some((item) => item.productId === id)); value.forEach((item) => { if (!selectedIds.value.includes(item.productId)) selectedIds.value.push(item.productId) }) }, { deep: true })
const selectAll = computed({ get: () => lines.value.length > 0 && selectedIds.value.length === lines.value.length, set: (checked) => { selectedIds.value = checked ? lines.value.map((item) => item.productId) : [] } })
const selectedLines = computed(() => lines.value.filter((item) => selectedIds.value.includes(item.productId)))
const selectedQuantity = computed(() => selectedLines.value.reduce((sum,item) => sum+item.quantity,0))
const selectedTotal = computed(() => selectedLines.value.reduce((sum,item) => sum+item.product.price*item.quantity,0))
function checkout() { if (!selectedIds.value.length) return; // 只保留勾选商品用于结算
  const notSelected = lines.value.filter((item) => !selectedIds.value.includes(item.productId))
  notSelected.forEach((item) => removeFromCart(item.productId))
  router.push('/checkout')
}
</script>
