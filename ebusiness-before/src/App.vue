<template>
  <div class="store-app">
    <StoreHeader />
    <div v-if="shop.catalogError" class="catalog-alert" role="alert">
      <div class="catalog-alert__copy">
        <strong>商品数据同步失败</strong>
        <span>{{ shop.catalogError }}。后台改动商品后，这里会自动重新同步。</span>
      </div>
      <button type="button" class="catalog-alert__retry" :disabled="shop.catalogLoading" @click="retryCatalog">
        {{ shop.catalogLoading ? '重试中…' : '立即重试' }}
      </button>
    </div>
    <main class="store-main"><router-view /></main>
    <StoreFooter />
  </div>
</template>

<script setup>
import StoreHeader from '@/components/layout/StoreHeader.vue'
import StoreFooter from '@/components/layout/StoreFooter.vue'
import { loadCatalog, shop } from '@/store/shop'

function retryCatalog() {
  loadCatalog().catch(() => {})
}
</script>

<style scoped>
.catalog-alert {
  position: relative;
  z-index: 19;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  width: min(1240px, calc(100% - 40px));
  padding: 12px 18px;
  margin: 14px auto 0;
  color: #6f4b19;
  background: rgba(255, 244, 219, 0.92);
  border: 1px solid rgba(208, 153, 63, 0.36);
  border-radius: 14px;
  box-shadow: 0 12px 30px rgba(28, 45, 72, 0.12);
  -webkit-backdrop-filter: blur(14px);
  backdrop-filter: blur(14px);
}

.catalog-alert__copy {
  display: grid;
  gap: 3px;
  font-size: 12px;
  line-height: 1.5;
}

.catalog-alert__copy strong {
  font-size: 13px;
}

.catalog-alert__retry {
  flex-shrink: 0;
  min-height: 32px;
  padding: 0 14px;
  color: #6f4b19;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.55);
  border: 1px solid rgba(146, 104, 38, 0.28);
  border-radius: 999px;
}

.catalog-alert__retry:disabled {
  cursor: wait;
  opacity: 0.6;
}

@media (max-width: 620px) {
  .catalog-alert {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
