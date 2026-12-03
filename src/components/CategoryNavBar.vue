<script setup lang="ts">
import type { Category } from '@/types/product';
import { Button } from './ui';

defineProps<{
  categories: Pick<Category, 'name' | 'slug'>[];
  selectedSlug: string;
}>();

const emit = defineEmits<{
  select: [slug: string];
}>();
</script>

<template>
  <nav
    aria-label="Product categories"
    class="sticky top-16 z-44 py-2 overflow-x-auto border-b border-stone-200 bg-amber-50 lg:overflow-visible"
  >
    <ul
      class="mx-auto flex w-max min-w-full list-none items-center gap-2 px-4 py-2 sm:px-6 lg:w-full lg:max-w-7xl lg:justify-center lg:gap-x-2"
    >
      <li
        v-for="category in categories"
        :key="category.slug || category.name"
        class="shrink-0 lg:min-w-0 lg:flex-1"
      >
        <Button
          type="button"
          variant="ghost"
          class="h-full rounded-full px-4 py-2 text-center text-sm font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:text-base lg:w-full lg:whitespace-normal lg:px-2"
          :class="
            selectedSlug === category.slug
              ? 'bg-brand text-white shadow-sm'
              : 'text-stone-600 hover:bg-stone-100 hover:text-brand'
          "
          :aria-pressed="selectedSlug === category.slug"
          @click="emit('select', category.slug)"
        >
          {{ category.name }}
        </Button>
      </li>
    </ul>
  </nav>
</template>
