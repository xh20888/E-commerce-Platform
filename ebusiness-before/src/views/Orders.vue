<template>
  <section>
    <div class="page-heading"><div><div class="eyebrow">ORDER HISTORY</div><h1>我的订单</h1><p>每一份喜欢，都有迹可循。</p></div><router-link class="text-link" to="/products">继续探索 <span>→</span></router-link></div>
    <div v-if="shop.orders.length">
      <article v-for="order in shop.orders" :key="order.id" class="order-card glass-panel">
        <div class="order-head"><div><strong>订单编号：{{ order.id }}</strong><small>{{ formatDate(order.createdAt) }}</small></div><span class="status-pill">{{ order.status }}</span></div>
        <div class="order-items"><template v-for="item in order.items.slice(0,4)" :key="item.productId"><img :src="item.image" :alt="item.name" :title="item.name" /></template><span v-if="order.items.length>4" style="color:#c5c8dd;font-size:11px">+{{ order.items.length-4 }} 件</span></div>
        <div class="order-bottom"><span>{{ order.items.length }} 种商品</span><span>合计 <strong>{{ currency(order.total) }}</strong></span><router-link class="text-link" :to="`/orders/${order.id}`">订单详情 <span>→</span></router-link></div>
      </article>
    </div>
    <div v-else class="empty-state glass-panel"><div class="empty-icon">▤</div><h3>还没有订单记录</h3><p>发现喜欢的商品并完成结算，订单就会出现在这里。</p><router-link class="primary-button" to="/products">去发现好物 <span>↗</span></router-link></div>
  </section>
</template>
<script setup>
import { shop, currency } from '@/store/shop'
function formatDate(value) { return new Date(value).toLocaleString('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}) }
</script>
