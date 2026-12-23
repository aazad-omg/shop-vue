<script setup lang="ts">
import type { FilterInputs } from '@/types';
import { computed } from 'vue';
import BrandChecklistSkeleton from '../BrandChecklistSkeleton.vue';
import { Button, Input } from '../ui/index.ts';

defineProps<{
  availableBrands: string[];
  isLoadingBrands: boolean;
  brandError: string | null;
}>();

const filters = defineModel<FilterInputs>('filters', { required: true });

const emit = defineEmits<{
  clear: [];
  applyPrice: [minPrice: number | '', maxPrice: number | ''];
}>();

const hasActiveFilters = computed(
  () =>
    filters.value.selectedBrands.length > 0 ||
    filters.value.minPriceInput !== '' ||
    filters.value.maxPriceInput !== '',
);
const emitPriceFilter = () => {
  emit('applyPrice', filters.value.minPriceInput, filters.value.maxPriceInput);
};

const toggleBrand = (brand: string) => {
  const selectedBrands = filters.value.selectedBrands;
  filters.value = {
    ...filters.value,
    selectedBrands: selectedBrands.includes(brand)
      ? selectedBrands.filter((selected) => selected !== brand)
      : [...selectedBrands, brand],
  };
};

const updatePrice = (field: 'minPriceInput' | 'maxPriceInput', value: string | number) => {
  const price = typeof value === 'number' || value === '' ? value : Number(value);
  filters.value = { ...filters.value, [field]: price };
};
</script>

<template>
  <aside
    aria-label="Product filters"
    class="rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-dark-border dark:bg-dark-surface dark:text-dark-text"
  >
    <div class="flex items-center justify-between gap-3">
      <h2 class="text-lg font-semibold text-stone-900 dark:text-stone-100">Filters</h2>
      <Button
        type="button"
        variant="link"
        class="h-auto p-0 text-sm font-medium text-brand cursor-pointer hover:no-underline disabled:pointer-events-auto disabled:cursor-not-allowed disabled:hover:cursor-not-allowed dark:text-stone-200"
        :disabled="!hasActiveFilters"
        @click="emit('clear')"
      >
        Clear
      </Button>
    </div>

    <section class="mt-5 border-t border-stone-200 pt-4 dark:border-stone-700">
      <h3 class="text-sm font-semibold text-stone-800 dark:text-stone-100">Brand</h3>
      <div v-if="isLoadingBrands" role="status">
        <BrandChecklistSkeleton />
      </div>
      <p v-else-if="brandError" class="mt-3 text-sm text-red-700 dark:text-red-400" role="alert">
        Could not load brands: {{ brandError }}
      </p>
      <p
        v-else-if="availableBrands.length === 0"
        class="mt-3 text-sm text-stone-500 dark:text-stone-400"
      >
        No brands available.
      </p>
      <div v-else class="mt-3 max-h-56 space-y-2 overflow-y-auto">
        <label
          v-for="brand in availableBrands"
          :key="brand"
          class="flex cursor-pointer items-center gap-2 text-sm text-stone-700 dark:text-stone-200"
        >
          <input
            type="checkbox"
            :value="brand"
            :checked="filters.selectedBrands.includes(brand)"
            class="size-4 accent-brand dark:scheme-dark"
            @change="toggleBrand(brand)"
          />
          <span>{{ brand }}</span>
        </label>
      </div>
    </section>

    <form
      class="flex items-center gap-2 mt-5 border-t border-stone-200 py-4 dark:border-stone-700"
      @submit.prevent="emitPriceFilter"
    >
      <Input
        id="min-price"
        min="0"
        :model-value="filters.minPriceInput"
        type="number"
        placeholder="Min"
        @update:model-value="updatePrice('minPriceInput', $event)"
      />

      <span>-</span>
      <Input
        id="max-price"
        placeholder="Max"
        :model-value="filters.maxPriceInput"
        type="number"
        min="0"
        @update:model-value="updatePrice('maxPriceInput', $event)"
      />
      <Button type="button" @click="emitPriceFilter">Go</Button>
    </form>
  </aside>
</template>
