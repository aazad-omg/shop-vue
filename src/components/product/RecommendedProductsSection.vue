<script setup lang="ts">
import type { Product } from '@/types';
import ProductCard from './ProductCard.vue';
import ProductCardSkeleton from './ProductCardSkeleton.vue';

const props = defineProps<{
  products: Product[];
  isLoading: boolean;
  error: string | null;
  addToCart: (product: Product) => void;
}>();
</script>

<template>
  <section
    v-if="props.isLoading || props.error || props.products.length"
    class="mt-20"
    aria-label="Recommended products"
  >
    <h2 class="text-2xl font-bold text-stone-900">You might also like</h2>
    <p v-if="props.error" class="mt-4 text-red-700">
      Could not load recommendations: {{ props.error }}
    </p>
    <div class="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <RouterLink
        v-for="product in props.products"
        :key="product.id"
        :to="{
          name: 'product-detail',
          params: { slug: product.slug },
          query: { id: product.id },
        }"
        class="block transition-all duration-200 ease-out hover:-translate-y-1 hover:cursor-pointer"
      >
        <ProductCard :product="product" :add-to-cart="() => props.addToCart(product)" />
      </RouterLink>
      <ProductCardSkeleton
        v-for="index in props.isLoading ? 4 - props.products.length : 0"
        :key="`recommendation-skeleton-${index}`"
      />
    </div>
  </section>
</template>
