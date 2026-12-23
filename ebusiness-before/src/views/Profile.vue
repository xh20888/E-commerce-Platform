<template>
  <section>
    <div class="page-heading"><div><div class="eyebrow">YOUR ACCOUNT</div><h1>个人信息</h1><p>管理你的账户资料与购物记录。</p></div><button v-if="shop.user" class="secondary-button" @click="logout">退出登录</button><router-link v-else class="secondary-button" to="/login">登录账户</router-link></div>
    <div v-if="shop.user" class="profile-layout">
      <aside class="profile-aside glass-panel"><div class="profile-avatar">{{ (shop.profile.name || 'U').slice(0,1) }}</div><h3>{{ shop.profile.name || 'AURORA 用户' }}</h3><p>{{ shop.profile.email || shop.profile.phone || '欢迎来到 AURORA' }}</p><div class="profile-stats"><div><strong>{{ shop.orders.length }}</strong><small>我的订单</small></div><div><strong>{{ shop.favorites.length }}</strong><small>我的收藏</small></div></div></aside>
      <form class="profile-form glass-panel" @submit.prevent="save"><h3>账户资料</h3><div v-if="message" class="form-message form-success">{{ message }}</div><div class="field"><label for="profile-name">昵称</label><input id="profile-name" v-model.trim="form.name" required /></div><div class="field-row"><div class="field"><label for="profile-phone">手机号</label><input id="profile-phone" v-model.trim="form.phone" /></div><div class="field"><label for="profile-email">邮箱</label><input id="profile-email" v-model.trim="form.email" type="email" /></div></div><div class="field"><label for="profile-address">默认收货地址</label><textarea id="profile-address" v-model.trim="form.address" placeholder="填写常用收货地址"></textarea></div><button class="primary-button" type="submit">保存修改 <span>↗</span></button></form>
    </div>
    <div v-else class="empty-state glass-panel"><div class="empty-icon">◎</div><h3>登录后管理个人资料</h3><p>登录账户后即可编辑昵称、联系方式并查看购物数据。</p><router-link class="primary-button" to="/login">前往登录 <span>↗</span></router-link></div>
  </section>
</template>
<script setup>
import { reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { shop, saveProfile, signOut } from '@/store/shop'
const router = useRouter()
const form = reactive({ ...shop.profile })
const message = ref('')
watch(() => shop.profile, (value) => Object.assign(form,value), { deep:true })
function save() { saveProfile(form); message.value = '个人资料已保存在当前浏览器。' }
function logout() { signOut(); router.push('/') }
</script>
