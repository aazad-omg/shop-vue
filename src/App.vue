<script setup lang="ts">
import FullPageSpinner from '@/components/FullPageSpinner.vue';
import { Toaster } from '@/components/ui/sonner';
import { useUiStore } from '@/stores';
import 'vue-sonner/style.css';

const uiStore = useUiStore();
</script>

<template>
  <RouterView />
  <FullPageSpinner :loading="uiStore.isLoading" />
  <Toaster
    position="top-right"
    expand
    :gap="4"
    :visible-toasts="4"
    rich-colors
    :toast-options="{
      classes: {
        title: 'text-lg',
        description: 'text-base',
      },
    }"
  />
</template>

<style scoped></style>
