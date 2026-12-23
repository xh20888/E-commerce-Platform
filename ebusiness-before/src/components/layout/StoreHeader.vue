<template>
  <header class="site-header glass-panel">
    <div class="header-inner">
      <router-link class="brand" to="/" aria-label="AURORA 首页">
        <span class="brand-mark">A</span><span class="brand-copy"><strong>AURORA</strong><small>霓光集 · CURATED GOODS</small></span>
      </router-link>
      <nav class="main-nav" aria-label="主导航">
        <router-link to="/">首页</router-link>
        <router-link to="/products">探索好物</router-link>
        <router-link to="/favorites">我的收藏</router-link>
        <router-link to="/orders">订单</router-link>
      </nav>
      <div class="header-actions">
        <router-link class="icon-link favorite-shortcut" to="/favorites" aria-label="收藏"><span>♡</span></router-link>
        <router-link class="icon-link cart-shortcut" to="/cart" aria-label="购物车"><span>⌑</span><i v-if="cartCount">{{ cartCount }}</i></router-link>
        <router-link v-if="!shop.user" class="header-login" to="/login">登录 <span>↗</span></router-link>
        <router-link v-else class="avatar-link" to="/profile"><span class="avatar">{{ (shop.user.name || 'U').slice(0, 1) }}</span><span class="user-name">{{ shop.user.name }}</span></router-link>
      </div>
      <button class="mobile-menu" aria-label="打开菜单" @click="menuOpen = !menuOpen">☰</button>
    </div>
    <div v-if="menuOpen" class="mobile-nav"><router-link to="/products" @click="menuOpen = false">探索好物</router-link><router-link to="/favorites" @click="menuOpen = false">我的收藏</router-link><router-link to="/orders" @click="menuOpen = false">订单</router-link><router-link to="/profile" @click="menuOpen = false">个人信息</router-link></div>
  </header>
</template>
<script setup>
import { ref } from 'vue'
import { shop, cartCount } from '@/store/shop'
const menuOpen = ref(false)
</script>
