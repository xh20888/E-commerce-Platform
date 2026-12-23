<template>
  <section>
    <div v-if="createdOrder" class="success-panel glass-panel"><div class="success-mark">✓</div><div class="eyebrow" style="justify-content:center">ORDER PLACED</div><h1>订单提交成功</h1><p>感谢你的选择。订单 <strong style="color:#213d62">{{ createdOrder.id }}</strong> 已创建，所有信息保存在当前浏览器中。</p><div class="summary-total" style="max-width:320px;margin:22px auto 24px"><span>订单金额</span><strong>{{ currency(createdOrder.total) }}</strong></div><div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap"><router-link class="primary-button" :to="`/orders/${createdOrder.id}`">查看订单详情</router-link><router-link class="secondary-button" to="/products">继续购物</router-link></div></div>
    <template v-else>
      <div class="page-heading"><div><div class="eyebrow">CHECKOUT</div><h1>确认订单</h1><p>核对收货信息，完成这次心动选择。</p></div><router-link class="text-link" to="/cart">← 返回购物车</router-link></div>
      <div v-if="lines.length" class="checkout-layout">
        <form class="checkout-form glass-panel" @submit.prevent="submit"><h3 class="checkout-title">收货信息</h3>
          <div v-if="message" class="form-message">{{ message }}</div>
          <div class="field-row"><div class="field"><label for="recipient">收货人</label><input id="recipient" v-model.trim="form.recipient" placeholder="请输入收货人姓名" required /></div><div class="field"><label for="phone">联系电话</label><input id="phone" v-model.trim="form.phone" inputmode="tel" placeholder="请输入联系电话" required /></div></div>
          <div class="field"><label for="address">详细地址</label><textarea id="address" v-model.trim="form.address" placeholder="省 / 市 / 区 / 街道 / 门牌号" required></textarea></div>
          <div class="field"><label for="note">订单备注（选填）</label><input id="note" v-model.trim="form.note" placeholder="例如：工作日配送、放置门口等" /></div>
          <h3 class="checkout-title" style="margin-top:28px">配送方式</h3><div class="info-block"><strong>✦ 标准配送 · 免费</strong><small style="display:block;margin-top:6px;color:#c5c8dd">模拟配送服务，订单状态可在「我的订单」中查看。</small></div>
          <button class="primary-button" style="width:100%;margin-top:24px" type="submit">提交订单 · {{ currency(total) }} <span>↗</span></button>
        </form>
        <aside class="summary-card glass-panel"><h3>商品清单</h3><div v-for="item in lines" :key="item.productId" class="checkout-items"><img :src="item.product.image" :alt="item.product.name" /><div><strong>{{ item.product.name }}</strong><small>{{ item.quantity }} 件 × {{ currency(item.product.price) }}</small></div><strong style="font-size:11px">{{ currency(item.product.price*item.quantity) }}</strong></div><div class="summary-line" style="margin-top:22px"><span>商品金额</span><span>{{ currency(total) }}</span></div><div class="summary-line"><span>配送费用</span><span style="color:#1e7a6a">免费</span></div><div class="summary-total"><span>应付金额</span><strong>{{ currency(total) }}</strong></div></aside>
      </div>
      <div v-else class="empty-state glass-panel"><div class="empty-icon">⌑</div><h3>暂无待结算商品</h3><p>先将喜欢的商品加入购物车，再来完成订单。</p><router-link class="primary-button" to="/products">去逛逛 <span>↗</span></router-link></div>
    </template>
  </section>
</template>
<script setup>
import { computed, reactive, ref } from 'vue'
import { cartProducts, createOrder, currency } from '@/store/shop'
const lines = cartProducts
const total = computed(() => lines.value.reduce((sum,item) => sum + item.product.price * item.quantity,0))
const form = reactive({ recipient: '', phone: '', address: '', note: '' })
const message = ref('')
const createdOrder = ref(null)
function submit() {
  if (!/^\+?[0-9\-()\s]{7,20}$/.test(form.phone)) { message.value = '请输入有效的联系电话。'; return }
  const order = createOrder(form)
  if (!order) { message.value = '当前没有可提交的商品。'; return }
  createdOrder.value = order
}
</script>
