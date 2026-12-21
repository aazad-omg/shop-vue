<script setup lang="ts">
import { CheckIcon, ChevronsUpDownIcon } from '@lucide/vue';
import { computed } from 'vue';
import { Button } from '@/components/ui/button';
import {
  Combobox,
  ComboboxAnchor,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxViewport,
} from '@/components/ui/combobox';
import { Spinner } from '@/components/ui/spinner';
import type { Category } from '@/types/product';

const props = defineProps<{
  categories: Category[];
  loading: boolean;
  error: string | null;
  invalid: boolean;
}>();

const selectedCategories = defineModel<string[]>({ required: true });
const selectedCategoryNames = computed(() =>
  props.categories
    .filter((category) => selectedCategories.value.includes(category.id))
    .map((category) => category.name)
    .join(', '),
);
</script>

<template>
  <Combobox v-model="selectedCategories" multiple>
    <ComboboxAnchor as-child class="w-full">
      <ComboboxTrigger as-child>
        <Button
          type="button"
          variant="outline"
          :aria-invalid="invalid"
          aria-labelledby="product-categories-label product-categories-value"
          aria-describedby="product-categories-error"
          class="w-full min-w-0 max-w-full justify-between rounded-xl border-stone-200 bg-white px-3.5 text-stone-700"
        >
          <span id="product-categories-value" class="min-w-0 flex-1 truncate text-left">
            {{ selectedCategoryNames || 'Select categories' }}
          </span>
          <ChevronsUpDownIcon class="size-4 shrink-0 opacity-50" aria-hidden="true" />
        </Button>
      </ComboboxTrigger>
    </ComboboxAnchor>
    <ComboboxList class="w-(--reka-combobox-trigger-width)" align="start">
      <ComboboxInput placeholder="Search categories..." aria-label="Search categories" />
      <ComboboxViewport>
        <div
          v-if="loading"
          class="flex items-center justify-center gap-2 py-10 text-sm text-stone-500"
          role="status"
        >
          <Spinner class="size-8 text-brand-700" aria-hidden="true" />
          <p class="font-medium text-brand-700">Loading categories...</p>
        </div>
        <p v-else-if="error" role="alert" class="p-3 text-sm text-red-700">
          {{ error }}
        </p>
        <template v-else-if="categories.length">
          <ComboboxEmpty>No categories found.</ComboboxEmpty>
          <ComboboxGroup>
            <ComboboxItem
              v-for="category in categories"
              :key="category.id"
              :value="category.id"
              :text-value="category.name"
              class="hover:cursor-pointer hover:bg-stone-100"
            >
              <span
                class="flex size-4 shrink-0 items-center justify-center rounded border border-stone-300"
                :class="
                  selectedCategories.includes(category.id)
                    ? 'border-brand-900 bg-brand-900 text-white'
                    : 'text-transparent'
                "
                aria-hidden="true"
              >
                <CheckIcon class="size-3.5 text-current" />
              </span>
              {{ category.name }}
            </ComboboxItem>
          </ComboboxGroup>
        </template>
        <p v-else class="p-3 text-sm text-stone-500">No categories available.</p>
      </ComboboxViewport>
    </ComboboxList>
  </Combobox>
</template>
