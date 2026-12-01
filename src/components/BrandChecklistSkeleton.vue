<script setup lang="ts">
import { Skeleton } from './ui';

const rowWidths = ['w-3/5', 'w-2/5', 'w-1/2', 'w-4/5', 'w-2/5'];
</script>

<template>
  <div aria-hidden="true" class="mt-3 max-h-56 space-y-2 overflow-hidden">
    <div v-for="(width, index) in rowWidths" :key="index" class="flex items-center gap-2">
      <Skeleton class="size-4 shrink-0 rounded-sm" />
      <Skeleton :class="['h-4', width]" />
    </div>
  </div>
</template>
