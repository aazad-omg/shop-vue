<script setup lang="ts">
import { Plus } from '@lucide/vue';
import useVuelidate from '@vuelidate/core';
import { helpers, required } from '@vuelidate/validators';
import { reactive, ref } from 'vue';
import ValidatedInput from '../ValidatedInput.vue';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Spinner,
} from '../ui';

const props = defineProps<{
  isAddingCategory: boolean;
}>();
const emit = defineEmits<{
  add: [name: string, slug: string];
}>();

const form = reactive({ categoryName: '' });
const isAddDialogOpen = ref(false);

const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const rules = {
  categoryName: {
    required: helpers.withMessage('Enter a category name', required),
    validCategoryName: helpers.withMessage(
      'Enter a valid category name',
      (value: string) => !value || Boolean(slugify(value)),
    ),
  },
};

const v$ = useVuelidate(rules, form);

const addCategory = async () => {
  if (!(await v$.value.$validate())) return;
  const name = form.categoryName.trim();
  const slug = slugify(name);

  isAddDialogOpen.value = false;
  form.categoryName = '';
  v$.value.$reset();
  emit('add', name, slug);
};

const handleAddDialogOpenChange = (open: boolean) => {
  if (props.isAddingCategory) return;
  isAddDialogOpen.value = open;
  if (!open) {
    form.categoryName = '';
    v$.value.$reset();
  }
};
</script>

<template>
  <Dialog :open="isAddDialogOpen" @update:open="handleAddDialogOpenChange">
    <DialogTrigger as-child>
      <Button
        type="button"
        :disabled="props.isAddingCategory"
        :aria-label="props.isAddingCategory ? 'Adding category' : undefined"
        class="flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-900 px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-700"
      >
        <Spinner v-if="props.isAddingCategory" />
        <template v-else>
          <Plus class="size-4" />
          Add category
        </template>
      </Button>
    </DialogTrigger>
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Add category</DialogTitle>
        <DialogDescription>Create a new product category.</DialogDescription>
      </DialogHeader>
      <form novalidate class="grid gap-4" @submit.prevent="addCategory">
        <ValidatedInput
          id="category-name"
          v-model="v$.categoryName.$model"
          label="Category name"
          placeholder="Category name"
          required
          trim
          :disabled="props.isAddingCategory"
          :validation="v$.categoryName"
          input-class="h-10 rounded-xl border border-stone-200 px-3 text-sm text-stone-700 outline-none placeholder:text-stone-400 focus:border-stone-400 focus:ring-4 focus:ring-stone-100 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            :disabled="props.isAddingCategory"
            @click="handleAddDialogOpenChange(false)"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            :disabled="props.isAddingCategory"
            class="rounded-xl bg-brand-900 text-white shadow-sm transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Add category
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
