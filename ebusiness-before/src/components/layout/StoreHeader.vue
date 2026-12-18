<template>
  <header class="store-header">
    <div class="store-header__inner">
      <router-link class="store-header__brand" to="/">电商商城</router-link>
      <nav class="store-header__nav">
        <router-link to="/">首页</router-link>
        <router-link to="/products">商品列表</router-link>
        <router-link to="/cart">购物车</router-link>
        <router-link to="/orders">我的订单</router-link>
        <router-link to="/favorites">我的收藏</router-link>
        <router-link to="/profile">个人信息</router-link>
      </nav>
      <div class="store-header__actions">
        <router-link to="/login">登录</router-link>
        <router-link class="store-header__register" to="/register">注册</router-link>
      </div>
    </div>
  </header>
</template>

<style scoped>
.store-header {
  position: sticky;
  top: 0;
  z-index: 10;
  background-color: #fff;
  border-bottom: 1px solid #ebeef5;
}

.store-header__inner {
  display: flex;
  align-items: center;
  gap: 32px;
  max-width: 1200px;
  height: 64px;
  padding: 0 20px;
  margin: 0 auto;
}

.store-header__brand {
  font-size: 20px;
  font-weight: 700;
  color: #409eff;
  white-space: nowrap;
}

.store-header__nav {
  display: flex;
  flex: 1;
  gap: 20px;
  font-size: 14px;
  color: #4b5563;
}

.store-header__nav a:hover,
.store-header__nav .router-link-active {
  color: #409eff;
}

.store-header__actions {
  display: flex;
  gap: 12px;
  font-size: 14px;
  color: #4b5563;
}

.store-header__register {
  padding: 6px 14px;
  color: #fff;
  background-color: #409eff;
  border-radius: 4px;
}
</style>
