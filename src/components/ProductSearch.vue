<script setup lang="ts">
import { useDebounceFn, useMediaQuery } from '@vueuse/core';
import { Button } from '@/components/ui/button';
import {
  Combobox,
  ComboboxAnchor,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxViewport,
} from '@/components/ui/combobox';
import { XIcon } from '@lucide/vue';
import type { Product } from '@/types';
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useProducts } from '@/composables';
import { handleImageFallback } from '@/helpers';
import { unsplashUrl } from '@/helpers/imageResizer';
import { ROUTES } from '@/constants';

const router = useRouter();
const searchElement = ref<HTMLElement | null>(null);
const searchTerm = ref('');
const isAboveMd = useMediaQuery('(min-width: 48rem)');
const isDebounceActive = ref(false);

const { fallbackImage, handleImageError } = handleImageFallback();

const thumbnailUrl = (product: Product) => {
  const url = product.images[0];
  return url ? unsplashUrl(url, { w: 80, h: 80, q: 60, dpr: 2 }) : fallbackImage;
};

const {
  products: searchResults,
  isLoading: isSearching,
  error: searchError,
  fetchProducts: fetchProductSearch,
  cancelFetch: cancelProductSearch,
} = useProducts(() => ({
  searchTerm: searchTerm.value,
  limit: 5,
}));

const debouncedProductSearch = useDebounceFn(() => {
  isDebounceActive.value = false;
  fetchProductSearch();
}, 300);

watch(searchTerm, (term) => {
  cancelProductSearch();

  if (term.trim().length <= 2) {
    debouncedProductSearch.cancel();
    isDebounceActive.value = false;
    searchResults.value = [];
    return;
  }

  isDebounceActive.value = true;
  debouncedProductSearch();
});

const clearSearch = () => {
  searchTerm.value = '';
};

const handleSearchShortcut = (event: KeyboardEvent) => {
  if (
    event.defaultPrevented ||
    event.altKey ||
    event.shiftKey ||
    !(event.ctrlKey || event.metaKey) ||
    event.key.toLocaleLowerCase() !== 'k'
  ) {
    return;
  }

  event.preventDefault();
  searchElement.value?.querySelector<HTMLInputElement>('[data-slot="command-input"]')?.focus();
};

const handleProductSelect = (product: Product) => {
  router.push({
    name: ROUTES.PRODUCT_DETAIL,
    params: { slug: product.slug },
    query: { id: product.id },
  });
};

onMounted(() => window.addEventListener('keydown', handleSearchShortcut));
onUnmounted(() => {
  window.removeEventListener('keydown', handleSearchShortcut);
  debouncedProductSearch.cancel();
});
</script>

<template>
  <div
    ref="searchElement"
    role="search"
    class="col-span-2 row-start-2 w-full min-w-0 md:col-span-1 md:col-start-2 md:row-start-1 md:mx-auto md:max-w-xl"
  >
    <Combobox :ignore-filter="true">
      <ComboboxAnchor
        class="flex w-full items-center rounded-md border border-stone-300 bg-white shadow-sm transition-colors focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20 dark:border-dark-border dark:bg-dark-secondary dark:focus-within:border-dark-brand dark:focus-within:ring-dark-brand/20"
      >
        <ComboboxInput
          v-model="searchTerm"
          :placeholder="isAboveMd ? 'Search products... (Ctrl+K / ⌘+K)' : 'Search products...'"
          class="h-10 min-w-0 flex-1 border-0 px-3"
        />
        <Button
          v-if="searchTerm"
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Clear search"
          title="Clear search"
          class="mr-2 size-8 shrink-0 rounded-sm text-stone-500 hover:bg-stone-100 hover:text-stone-800 dark:text-dark-muted dark:hover:bg-dark-secondary dark:hover:text-dark-text"
          @mousedown.prevent
          @click.stop="clearSearch"
        >
          <XIcon class="size-4" />
        </Button>
      </ComboboxAnchor>

      <ComboboxList
        v-if="searchTerm.trim().length > 2"
        class="max-h-64 w-(--reka-combobox-trigger-width) z-60"
      >
        <ComboboxViewport>
          <ComboboxEmpty v-if="searchError">
            Could not search products: {{ searchError }}
          </ComboboxEmpty>
          <ComboboxEmpty v-else-if="isSearching || isDebounceActive"
            >Searching products...</ComboboxEmpty
          >
          <ComboboxEmpty v-else>No products found.</ComboboxEmpty>
          <ComboboxGroup>
            <ComboboxItem
              v-for="product in searchResults"
              :key="product.id"
              :value="product"
              class="flex items-center gap-3 py-2 hover:cursor-pointer"
              @select="handleProductSelect(product)"
            >
              <img
                :src="thumbnailUrl(product)"
                alt=""
                loading="lazy"
                class="size-10 shrink-0 rounded object-cover"
                @error="handleImageError"
              />
              <span class="min-w-0 truncate">{{ product.name }}</span>
            </ComboboxItem>
          </ComboboxGroup>
        </ComboboxViewport>
      </ComboboxList>
    </Combobox>
  </div>
</template>
