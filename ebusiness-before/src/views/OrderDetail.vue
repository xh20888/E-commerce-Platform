<template>
  <section>
    <div class="page-heading"><div><div class="eyebrow">ORDER DETAILS</div><h1>订单详情</h1><p>查看订单商品与配送信息。</p></div><router-link class="text-link" to="/orders">← 返回我的订单</router-link></div>
    <template v-if="order">
      <div class="content-card glass-panel" style="margin-bottom:18px"><div class="order-head" style="padding:0 0 18px"><div><strong>订单编号：{{ order.id }}</strong><small>创建时间：{{ formatDate(order.createdAt) }}</small></div><span class="status-pill">{{ order.status }}</span></div><div class="order-detail-grid" style="padding-top:17px"><div class="info-block"><small>收货人</small><strong>{{ order.recipient }}</strong></div><div class="info-block"><small>联系电话</small><strong>{{ order.phone }}</strong></div><div class="info-block" style="grid-column:1/-1"><small>收货地址</small><strong>{{ order.address }}</strong></div><div class="info-block" style="grid-column:1/-1"><small>订单备注</small><strong>{{ order.note || '无' }}</strong></div></div></div>
      <div class="content-card glass-panel"><h3 style="margin:0 0 13px;font-size:15px">商品明细</h3><div v-for="item in order.items" :key="item.productId" class="cart-row" style="grid-template-columns:72px 1fr auto;padding:12px 0"><img :src="item.image" :alt="item.name" style="width:72px;height:68px" /><div class="cart-product"><strong>{{ item.name }}</strong><small>{{ item.quantity }} 件</small></div><div class="cart-price">{{ currency(item.price*item.quantity) }}</div></div><div class="summary-total"><span>订单总额</span><strong>{{ currency(order.total) }}</strong></div></div>
    </template>
    <div v-else class="empty-state glass-panel"><div class="empty-icon">?</div><h3>没有找到这笔订单</h3><p>订单可能不存在，或已被清除。</p><router-link class="primary-button" to="/orders">返回订单列表</router-link></div>
  </section>
</template>
<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { shop, currency } from '@/store/shop'
const route = useRoute()
const order = computed(() => shop.orders.find((item) => item.id === route.params.id))
function formatDate(value) { return new Date(value).toLocaleString('zh-CN') }
</script>
