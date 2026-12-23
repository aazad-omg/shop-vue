<script setup lang="ts">
import CategoryNavBar from '@/components/CategoryNavBar.vue';
import {
  ProductBanner,
  ProductCard,
  ProductCardSkeleton,
  ProductFilters,
} from '@/components/product';
import { Spinner } from '@/components/ui/spinner';
import { useCartDrawer, useCategories, useProducts } from '@/composables';
import { ROUTES } from '@/constants';
import { fetchProductBrands } from '@/services';
import { useCartStore } from '@/stores';
import type { FilterInputs, Product } from '@/types';
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';

const cart = useCartStore();
const isCartOpen = useCartDrawer();
const route = useRoute();
const router = useRouter();

const { categories, isLoaded: categoriesLoaded, fetchCategories } = useCategories();

const selectedCategorySlug = ref('');
const filterInputs = ref<FilterInputs>({
  minPriceInput: '',
  maxPriceInput: '',
  selectedBrands: [],
});

const parsePrice = (value: number | ''): number | undefined => {
  if (value === '') return undefined;
  return Number.isFinite(value) && value >= 0 ? value : undefined;
};

const parseQueryPrice = (value: unknown): number | '' => {
  if (typeof value !== 'string' || value.trim() === '') return '';
  const parsedValue = Number(value);
  return Number.isFinite(parsedValue) && parsedValue >= 0 ? parsedValue : '';
};

const availableBrands = ref<string[]>([]);
const isLoadingBrands = ref(false);
const brandError = ref<string | null>(null);

const selectedCategoryId = computed(
  () => categories.value.find(({ slug }) => slug === selectedCategorySlug.value)?.id,
);

const loadMoreTrigger = ref<HTMLElement | null>(null);

const { products, isLoading, error, hasMore, fetchProducts, loadMoreProducts } = useProducts(
  () => ({
    limit: 20,
    categoryId: selectedCategoryId.value,
    minPrice: parsePrice(parseQueryPrice(route.query.minPrice)),
    maxPrice: parsePrice(parseQueryPrice(route.query.maxPrice)),
    brands: filterInputs.value.selectedBrands,
  }),
);

// Detect when an HTML element
// enters or leaves the visible area of the browser
let observer: IntersectionObserver | null = null;

let brandController: AbortController | null = null;

const loadAvailableBrands = async () => {
  const controller = new AbortController();
  brandController = controller;
  isLoadingBrands.value = true;
  brandError.value = null;

  try {
    availableBrands.value = await fetchProductBrands(controller.signal);
  } catch (err) {
    if (controller.signal.aborted) return;
    console.error('Error fetching product brands:', err);
    brandError.value = err instanceof Error ? err.message : 'Failed to load product brands';
  } finally {
    if (!controller.signal.aborted) isLoadingBrands.value = false;
  }
};

watch(
  () => route.query.category,
  async (value) => {
    const categorySlug = typeof value === 'string' ? value : '';
    if (categorySlug !== selectedCategorySlug.value) filterInputs.value.selectedBrands = [];
    selectedCategorySlug.value = categorySlug;
    if (selectedCategorySlug.value && !categoriesLoaded.value) return;
    await fetchProducts();
  },
  { immediate: true },
);

watch(
  () => route.query.brand,
  (value) => {
    const brandNames = [value].flat().filter((name): name is string => typeof name === 'string');
    filterInputs.value.selectedBrands = [...new Set(brandNames)];
  },
  { immediate: true },
);

watch(
  () => ({
    min: parseQueryPrice(route.query.minPrice),
    max: parseQueryPrice(route.query.maxPrice),
  }),
  ({ min, max }) => {
    filterInputs.value.minPriceInput = min;
    filterInputs.value.maxPriceInput = max;
  },
  { immediate: true },
);

watch([() => route.query.minPrice, () => route.query.maxPrice], async () => {
  await fetchProducts();
});

watch(categoriesLoaded, async (loaded) => {
  if (loaded && selectedCategorySlug.value) {
    await fetchProducts();
  }
});

watch(
  () => filterInputs.value.selectedBrands,
  async () => {
    await router.replace({
      query: {
        ...route.query,
        brand: filterInputs.value.selectedBrands.length
          ? [...filterInputs.value.selectedBrands]
          : undefined,
      },
    });
    await fetchProducts();
  },
  { deep: true },
);

onMounted(() => {
  fetchCategories();
  void loadAvailableBrands();

  observer = new IntersectionObserver(
    (entries) => {
      if (entries[0]?.isIntersecting) {
        loadMore();
      }
    },
    {
      root: null,
      rootMargin: '300px',
      threshold: 0,
    },
  );

  if (loadMoreTrigger.value) {
    // tell the IntersectionObserver to watch the element
    observer?.observe(loadMoreTrigger.value);
  }
});

onUnmounted(() => {
  observer?.disconnect();
  brandController?.abort();
});

const loadMore = () => {
  loadMoreProducts();
};

const selectCategory = (categorySlug: string) => {
  router.push({
    query: {
      ...route.query,
      category: categorySlug || undefined,
    },
  });
};

const clearFilters = async () => {
  filterInputs.value.minPriceInput = '';
  filterInputs.value.maxPriceInput = '';
  await router.replace({
    query: {
      ...route.query,
      brand: undefined,
      minPrice: undefined,
      maxPrice: undefined,
    },
  });
  if (filterInputs.value.selectedBrands.length) filterInputs.value.selectedBrands = [];
};

const applyPriceFilter = async (submittedMinPrice: number | '', submittedMaxPrice: number | '') => {
  const normalizedMinPrice = parsePrice(submittedMinPrice);
  const normalizedMaxPrice = parsePrice(submittedMaxPrice);

  filterInputs.value.minPriceInput = normalizedMinPrice ?? '';
  filterInputs.value.maxPriceInput = normalizedMaxPrice ?? '';

  if (
    normalizedMinPrice !== undefined &&
    normalizedMaxPrice !== undefined &&
    normalizedMinPrice > normalizedMaxPrice
  ) {
    filterInputs.value.maxPriceInput = normalizedMinPrice;
  }

  const appliedMinPrice = parsePrice(filterInputs.value.minPriceInput);
  const appliedMaxPrice = parsePrice(filterInputs.value.maxPriceInput);

  await router.replace({
    query: {
      ...route.query,
      minPrice: appliedMinPrice === undefined ? undefined : String(appliedMinPrice),
      maxPrice: appliedMaxPrice === undefined ? undefined : String(appliedMaxPrice),
    },
  });
  await fetchProducts();
};

const addCurrentProductToCart = (product: Product) => {
  cart.addToCart(product, 1);
  isCartOpen.value = true;
};
</script>

<template>
  <!-- Root div -->
  <div class="min-h-screen w-full bg-amber-50 dark:bg-dark-canvas dark:text-dark-text">
    <CategoryNavBar
      v-if="categoriesLoaded"
      :categories="categories"
      :selected-slug="selectedCategorySlug"
      @select="selectCategory"
    />

    <main class="w-full max-w-screen-2xl px-4 pb-10">
      <div class="mt-6 grid items-start gap-6 md:grid-cols-4 lg:gap-8">
        <ProductFilters
          class="hidden md:grid md:sticky md:top-40 md:col-span-1"
          v-model:filters="filterInputs"
          :available-brands="availableBrands"
          :is-loading-brands="isLoadingBrands"
          :brand-error="brandError"
          @clear="clearFilters"
          @apply-price="applyPriceFilter"
        />
        <section aria-label="Products" class="min-w-0 md:col-span-3">
          <ProductBanner />
          <div
            v-if="isLoading && products.length === 0"
            class="mt-1 grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
            aria-label="Loading products"
          >
            <ProductCardSkeleton v-for="index in 8" :key="index" />
          </div>

          <p v-else-if="error" class="py-16 text-center text-red-700 dark:text-red-400" role="alert">
            Could not load products: {{ error }}
          </p>

          <div v-else class="mt-1">
            <div class="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              <RouterLink
                v-for="product in products"
                :key="product.id"
                :to="{
                  name: ROUTES.PRODUCT_DETAIL,
                  params: { slug: product.slug },
                  query: { id: product.id },
                }"
                class="block transition-all duration-200 ease-out hover:-translate-y-1"
              >
                <ProductCard
                  :product="product"
                  :add-to-cart="() => addCurrentProductToCart(product)"
                />
              </RouterLink>
            </div>

            <p v-if="products.length === 0" class="py-16 text-center text-stone-600 dark:text-stone-300">
              No products match these filters.
            </p>
          </div>
          <!-- Infinite scroll trigger -->
          <div ref="loadMoreTrigger" class="flex justify-center py-8">
            <Spinner class="size-10" aria-hidden="true" v-if="isLoading" />

            <p v-else-if="!hasMore" class="text-sm text-gray-500 dark:text-stone-400">
              You've reached the end.
            </p>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>
