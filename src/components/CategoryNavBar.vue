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
    class="sticky top-16 z-44 py-2 overflow-x-auto border-b border-stone-200 bg-amber-50 scrollbar-thin [&::-webkit-scrollbar]:h-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-stone-300 dark:[&::-webkit-scrollbar-thumb]:bg-dark-border dark:border-dark-border dark:bg-dark-canvas"
  >
    <ul class="mx-auto flex w-max min-w-full list-none items-center gap-2 px-4 py-2 sm:px-6">
      <li v-for="category in categories" :key="category.slug || category.name" class="shrink-0">
        <Button
          type="button"
          variant="ghost"
          class="h-full whitespace-nowrap rounded-full px-4 py-2 text-center font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:text-base"
          :class="
            selectedSlug === category.slug
              ? 'bg-brand text-white shadow-sm dark:bg-dark-brand dark:text-dark-on-brand'
              : 'text-stone-600  hover:bg-stone-100 hover:text-brand dark:text-dark-muted dark:hover:bg-dark-secondary dark:hover:text-dark-text'
          "
          :aria-pressed="selectedSlug === category.slug"
          @click="emit('select', category.slug)"
        >
          <p class="text-base xl:text-sm">{{ category.name }}</p>
        </Button>
      </li>
    </ul>
  </nav>
</template>
