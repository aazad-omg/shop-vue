<script setup lang="ts">
import { Star } from '@lucide/vue';

withDefaults(
  defineProps<{
    rating: number;
    size?: 'sm' | 'md';
    reviews?: number;
  }>(),
  { size: 'md' },
);

const formatCount = (count: number) =>
  new Intl.NumberFormat(undefined, { notation: 'compact' }).format(count);
</script>

<template>
  <div class="flex items-center gap-1.5">
    <span class="sr-only">Rated {{ rating }} out of 5</span>
    <div class="relative flex" aria-hidden="true">
      <div class="flex text-line dark:text-dark-secondary">
        <Star
          v-for="i in 5"
          :key="i"
          :class="size === 'sm' ? 'size-3.5' : 'size-4.5'"
          fill="currentColor"
          stroke-width="0"
        />
      </div>
      <div
        class="absolute inset-0 flex overflow-hidden text-clay dark:text-dark-clay"
        :style="{ width: `${(rating / 5) * 100}%` }"
      >
        <Star
          v-for="i in 5"
          :key="i"
          :class="size === 'sm' ? 'size-3.5 shrink-0' : 'size-4.5 shrink-0'"
          fill="currentColor"
          stroke-width="0"
        />
      </div>
    </div>
    <span :class="size === 'sm' ? 'text-xs' : 'text-sm'" class="font-medium tabular-nums">{{
      rating.toFixed(1)
    }}</span>
    <span v-if="reviews" :class="size === 'sm' ? 'text-xs' : 'text-sm'" class="">
      ({{ formatCount(reviews) }})
    </span>
  </div>
</template>
