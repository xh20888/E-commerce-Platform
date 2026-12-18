<template>
  <el-container class="admin-layout">
    <el-aside width="220px" class="admin-layout__aside">
      <div class="admin-layout__brand">电商后台</div>
      <AdminSidebar />
    </el-aside>
    <el-container>
      <el-header class="admin-layout__header">
        <AdminHeader />
      </el-header>
      <el-main class="admin-layout__main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import AdminHeader from './AdminHeader.vue'
import AdminSidebar from './AdminSidebar.vue'
</script>

<style scoped>
.admin-layout {
  min-height: 100vh;
}

.admin-layout__aside {
  color: #fff;
  background-color: #001529;
}

.admin-layout__brand {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 60px;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #fff;
  background-color: #002140;
}

.admin-layout__header {
  display: flex;
  align-items: center;
  background-color: #fff;
  border-bottom: 1px solid #ebeef5;
}

.admin-layout__main {
  padding: 20px;
  background-color: #f5f7fa;
}
</style>
