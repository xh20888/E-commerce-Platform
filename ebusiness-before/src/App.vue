<template>
  <div class="store-app">
    <div class="ambient ambient-one"></div><div class="ambient ambient-two"></div><div class="ambient ambient-three"></div>
    <StoreHeader />
    <main class="store-main"><router-view /></main>
    <StoreFooter />
  </div>
</template>

<script setup>
import StoreHeader from '@/components/layout/StoreHeader.vue'
import StoreFooter from '@/components/layout/StoreFooter.vue'
</script>
