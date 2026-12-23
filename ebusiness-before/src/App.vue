<template>
  <div class="store-app">
    <StoreHeader />
    <main class="store-main"><router-view /></main>
    <StoreFooter />
  </div>
</template>

<script setup>
import StoreHeader from '@/components/layout/StoreHeader.vue'
import StoreFooter from '@/components/layout/StoreFooter.vue'
</script>
