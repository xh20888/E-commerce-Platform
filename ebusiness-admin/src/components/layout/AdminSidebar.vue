<template>
  <el-menu
    :default-active="$route.path"
    class="admin-sidebar"
    router
    background-color="#001529"
    text-color="#d9d9d9"
    active-text-color="#409eff"
  >
    <el-menu-item index="/categories">类型管理</el-menu-item>
    <el-menu-item index="/products">商品管理</el-menu-item>
    <el-menu-item index="/orders">订单管理</el-menu-item>
    <el-menu-item index="/stats/sales">销量统计</el-menu-item>
    <el-menu-item index="/stats/orders">订单统计</el-menu-item>
  </el-menu>
</template>

<style scoped>
.admin-sidebar {
  border-right: none;
}
</style>
