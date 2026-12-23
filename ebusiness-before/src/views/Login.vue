<template>
  <section class="auth-layout">
    <div class="auth-intro"><div class="eyebrow">WELCOME BACK</div><h1>再次遇见<br /><span style="color:#bdb1ff">喜欢的生活。</span></h1><p>登录 AURORA，继续探索精选好物，查看订单动态，把心动灵感收藏起来。</p><div class="hero-note"><strong>YOUR DAILY<br />DOSE OF INSPIRATION</strong></div></div>
    <form class="auth-card glass-panel" @submit.prevent="submit"><h2>欢迎回来</h2><p class="auth-subtitle">登录你的 AURORA 账户</p>
      <div v-if="message" class="form-message">{{ message }}</div>
      <div class="field"><label for="login-account">邮箱 / 手机号 / 用户名</label><input id="login-account" v-model.trim="account" autocomplete="username" placeholder="请输入账号" required /></div>
      <div class="field"><label for="login-password">密码</label><input id="login-password" v-model="password" type="password" autocomplete="current-password" placeholder="请输入密码" required /></div>
      <button class="primary-button auth-submit" type="submit">登录账户 <span>↗</span></button>
      <p class="auth-switch">还没有账户？ <router-link to="/register">立即注册</router-link></p>
      <p class="auth-switch" style="margin-top:12px">演示模式：首次可使用任意账号密码登录；注册后使用注册信息登录。</p>
    </form>
  </section>
</template>
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { signIn } from '@/store/shop'
const router = useRouter()
const account = ref('')
const password = ref('')
const message = ref('')
function submit() { const result = signIn(account.value, password.value); if (result.ok) router.push('/profile'); else message.value = result.message }
</script>
