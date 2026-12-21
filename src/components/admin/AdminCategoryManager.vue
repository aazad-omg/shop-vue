<script setup lang="ts">
import { useCategories } from '@/composables';
import { Trash2 } from '@lucide/vue';
import { computed, onMounted, ref } from 'vue';
import { toast } from 'vue-sonner';
import ConfirmationDialog from '../ConfirmationDialog.vue';
import { Button, Skeleton } from '../ui';
import AddCategoryForm from './AddCategoryForm.vue';

const {
  categories,
  isLoading: categoriesLoading,
  error: categoriesError,
  fetchCategories,
  addCategory: addCategoryAndRefresh,
  removeCategory,
} = useCategories();
const isAddingCategory = ref(false);
const removingCategoryId = ref<string | null>(null);
const isRemoveDialogOpen = ref(false);
const categoryToRemove = ref<{ id: string; name: string } | null>(null);
const managedCategories = computed(() => categories.value.filter((category) => category.slug));
const removeDialogConfig = computed(() => ({
  title: 'Remove category?',
  description: `Are you sure you want to remove "${categoryToRemove.value?.name ?? ''}"? This action cannot be undone.`,
  confirmLabel: 'Remove category',
}));

const addCategory = async (name: string, slug: string) => {
  isAddingCategory.value = true;
  try {
    await addCategoryAndRefresh(name, slug);
    toast.success('Category added');
  } catch (error) {
    toast.error(error instanceof Error ? error.message : 'Failed to add category');
  } finally {
    isAddingCategory.value = false;
  }
};

const requestRemoveCategory = (id: string, name: string) => {
  categoryToRemove.value = { id, name };
  isRemoveDialogOpen.value = true;
};

const confirmRemoveCategory = async () => {
  isRemoveDialogOpen.value = false;
  const category = categoryToRemove.value;
  if (!category || removingCategoryId.value) return;

  removingCategoryId.value = category.id;
  try {
    await removeCategory(category.id);
    toast.success('Category removed');
    categoryToRemove.value = null;
  } catch (error) {
    toast.error(error instanceof Error ? error.message : 'Failed to remove category');
  } finally {
    removingCategoryId.value = null;
  }
};

onMounted(() => fetchCategories());
</script>

<template>
  <section class="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-6">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 class="text-base font-semibold text-stone-900">Categories</h2>
        <p class="mt-1 text-sm text-stone-500">Add or remove product categories</p>
      </div>
      <AddCategoryForm :is-adding-category="isAddingCategory" @add="addCategory" />
    </div>

    <div v-if="categoriesLoading" role="status">
      <span class="sr-only">Loading categories...</span>
      <ul
        aria-hidden="true"
        class="mt-5 divide-y divide-stone-100 rounded-xl border border-stone-100"
      >
        <li
          v-for="index in 4"
          :key="index"
          class="flex items-center justify-between gap-3 px-4 py-3"
        >
          <div class="space-y-2">
            <Skeleton class="h-3 w-32" />
            <Skeleton class="h-2 w-20" />
          </div>
          <Skeleton class="size-6 rounded-sm" />
        </li>
      </ul>
    </div>

    <p v-else-if="categoriesError" role="alert" class="mt-5 text-sm text-rose-700">
      Could not load categories: {{ categoriesError }}
    </p>
    <p v-else-if="managedCategories.length === 0" class="mt-5 text-sm text-stone-500">
      No categories yet.
    </p>

    <ul v-else class="mt-5 divide-y divide-stone-100 rounded-xl border border-stone-100">
      <li
        v-for="category in managedCategories"
        :key="category.id || category.slug"
        class="flex items-center justify-between gap-3 px-4 py-3"
      >
        <div class="min-w-0">
          <p class="truncate text-sm font-medium text-stone-800">{{ category.name }}</p>
          <p class="mt-0.5 truncate text-xs text-stone-400">{{ category.slug }}</p>
        </div>
        <Button
          v-if="category.id"
          type="button"
          variant="ghost"
          size="icon"
          :disabled="removingCategoryId === category.id"
          :aria-label="`Remove ${category.name}`"
          class="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-stone-400 transition hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
          @click="requestRemoveCategory(category.id, category.name)"
        >
          <Trash2 class="size-4" />
        </Button>
      </li>
    </ul>
  </section>

  <ConfirmationDialog
    v-model:open="isRemoveDialogOpen"
    :loading="removingCategoryId !== null"
    :config="removeDialogConfig"
    @confirm="confirmRemoveCategory"
  />
</template>
