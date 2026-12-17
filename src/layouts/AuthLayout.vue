<script setup lang="ts">
import AppFooterCompact from '@/components/AppFooterCompact.vue';
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <main class="flex-1">
      <RouterView />
    </main>
    <AppFooterCompact />
  </div>
</template>
