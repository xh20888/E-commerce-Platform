import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './assets/styles/main.css'
import { loadCatalog, startCatalogRealtime } from './store/shop'

async function bootstrap() {
  try {
    await loadCatalog()
  } catch {
    // 商品服务不可用时仍渲染页面，由 App 展示错误提示并等待自动重连
  }

  createApp(App).use(router).mount('#app')
  startCatalogRealtime()
}

bootstrap()
