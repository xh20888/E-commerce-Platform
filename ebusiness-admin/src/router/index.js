import { createRouter, createWebHistory } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import { isAuthenticated } from '@/stores/auth'

const routes = [
  {
    path: '/login',
    name: 'AdminLogin',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/',
    component: AdminLayout,
    redirect: '/products',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'categories',
        name: 'CategoryManage',
        component: () => import('@/views/CategoryManage.vue'),
        meta: { title: '类型管理' }
      },
      {
        path: 'products',
        name: 'ProductManage',
        component: () => import('@/views/ProductManage.vue'),
        meta: { title: '商品管理' }
      },
      {
        path: 'orders',
        name: 'OrderManage',
        component: () => import('@/views/OrderManage.vue'),
        meta: { title: '订单管理' }
      },
      {
        path: 'stats/sales',
        name: 'SalesStatistics',
        component: () => import('@/views/SalesStatistics.vue'),
        meta: { title: '销量统计' }
      },
      {
        path: 'stats/orders',
        name: 'OrderStatistics',
        component: () => import('@/views/OrderStatistics.vue'),
        meta: { title: '订单统计' }
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'AdminNotFound',
    component: () => import('@/views/NotFound.vue'),
    meta: { title: '页面不存在' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {
  const loggedIn = isAuthenticated.value

  if (to.name === 'AdminLogin') {
    return loggedIn ? { path: '/products' } : true
  }

  if (to.matched.some((record) => record.meta.requiresAuth) && !loggedIn) {
    return { name: 'AdminLogin', query: { redirect: to.fullPath } }
  }

  return true
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} - 电商后台` : '电商后台'
})

export default router
