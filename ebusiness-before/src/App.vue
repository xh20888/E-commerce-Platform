<template>
  <div class="store-app">
    <StoreHeader />
    <main class="store-main">
      <router-view />
    </main>
    <StoreFooter />
  </div>
</template>

<script setup>
import StoreFooter from '@/components/layout/StoreFooter.vue'
import StoreHeader from '@/components/layout/StoreHeader.vue'
</script>
