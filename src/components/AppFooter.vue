<script setup lang="ts">
import ShopLogo from '@/components/ShopLogo.vue';
import { useCategories } from '@/composables';
import { ROUTES } from '@/constants';
import { onMounted } from 'vue';

const { categories, isLoading, error, fetchCategories } = useCategories();

onMounted(() => {
  fetchCategories();
});

const columns = [
  { title: 'Help', links: ['Track an order', 'Returns & exchanges', 'Shipping', 'Contact us'] },
  { title: 'ShopVue', links: ['Our standards', 'Meet the makers', 'Sell with us', 'Careers'] },
];
</script>

<template>
  <footer class="bg-brand-900 text-canvas/80 dark:bg-dark-footer dark:text-dark-muted">
    <div class="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4">
      <div>
        <ShopLogo class="text-white" />
        <p class="mt-3 max-w-xs text-sm leading-relaxed">
          A considered marketplace for goods that are made well and meant to last.
        </p>
      </div>

      <div>
        <h2 class="text-sm font-semibold text-canvas">Shop</h2>
        <p v-if="isLoading" class="mt-4 text-sm" role="status">Loading categories...</p>
        <div v-else-if="error" class="mt-4 text-sm" role="alert">
          <p>Could not load categories: {{ error }}</p>
          <button type="button" class="mt-2 underline hover:text-canvas" @click="fetchCategories">
            Try again
          </button>
        </div>

        <ul v-else class="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
          <li v-for="c in categories" :key="c.slug || c.name">
            <RouterLink
              :to="{ name: ROUTES.HOME, query: { category: c.slug || undefined } }"
              class="hover:text-canvas"
            >
              {{ c.name }}
            </RouterLink>
          </li>
        </ul>
      </div>

      <div v-for="col in columns" :key="col.title">
        <h2 class="text-sm font-semibold text-canvas">{{ col.title }}</h2>
        <ul class="mt-4 space-y-2 text-sm">
          <li v-for="link in col.links" :key="link">
            <a href="#" class="hover:text-canvas">{{ link }}</a>
          </li>
        </ul>
      </div>
    </div>
    <div class="border-t border-canvas/10">
      <p class="mx-auto max-w-7xl px-4 py-6 text-xs text-canvas/60">
        © {{ new Date().getFullYear() }} ShopVue. An e-commerce demo.
      </p>
    </div>
  </footer>
</template>
