<template>
  <section class="auth-layout">
    <div class="auth-intro"><div class="eyebrow">JOIN THE CLUB</div><h1>让灵感<br /><span style="color:#1e7a6a">从此有迹可循。</span></h1><p>创建账户，收藏你的心动清单。每一次探索，都成为更懂自己的生活提案。</p><div class="hero-note"><strong>CURATED GOODS<br />FOR YOUR EVERYDAY</strong></div></div>
    <form class="auth-card glass-panel" @submit.prevent="submit"><h2>创建账户</h2><p class="auth-subtitle">加入 AURORA 霓光集</p>
      <div v-if="message" class="form-message">{{ message }}</div>
      <div class="field"><label for="register-name">昵称</label><input id="register-name" v-model.trim="form.name" autocomplete="name" placeholder="你希望如何称呼你？" required /></div>
      <div class="field-row"><div class="field"><label for="register-email">邮箱</label><input id="register-email" v-model.trim="form.email" type="email" autocomplete="email" placeholder="name@example.com" required /></div><div class="field"><label for="register-phone">手机号</label><input id="register-phone" v-model.trim="form.phone" inputmode="tel" autocomplete="tel" placeholder="请输入手机号" required /></div></div>
      <div class="field"><label for="register-password">密码（至少 6 位）</label><input id="register-password" v-model="form.password" type="password" autocomplete="new-password" minlength="6" placeholder="设置登录密码" required /></div>
      <button class="primary-button auth-submit" type="submit">创建账户 <span>↗</span></button>
      <p class="auth-switch">已经拥有账户？ <router-link to="/login">返回登录</router-link></p>
    </form>
  </section>
</template>
<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { registerUser } from '@/store/shop'
const router = useRouter()
const form = reactive({ name: '', email: '', phone: '', password: '' })
const message = ref('')
function submit() { if (form.password.length < 6) { message.value = '密码至少需要 6 位。'; return } const result = registerUser(form); if (result.ok) router.push('/profile'); else message.value = result.message }
</script>
