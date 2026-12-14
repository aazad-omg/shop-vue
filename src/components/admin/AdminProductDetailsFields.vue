<script setup lang="ts">
import FormErrorMessage from '@/components/FormErrorMessage.vue';
import RichTextEditor from '@/components/RichTextEditor.vue';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { getFieldErrorMessage } from '@/helpers';
import type { Category } from '@/types/product';

type ValidatedField<T> = {
  $model: T;
  $error: boolean;
  $errors: { $message: unknown }[];
};

type ProductValidation = {
  name: ValidatedField<string>;
  brand: ValidatedField<string>;
  slug: ValidatedField<string>;
  subtitle: ValidatedField<string>;
  price: ValidatedField<number | null>;
  stock: ValidatedField<number | null>;
  categories: ValidatedField<string[]>;
  description: ValidatedField<string>;
};

const props = defineProps<{
  validation: ProductValidation;
  categories: Category[];
  categoriesLoading: boolean;
  categoriesError: string | null;
}>();

const validation = { ...props.validation };
const publishingStatus = defineModel<string>('publishingStatus', { required: true });

const emit = defineEmits<{
  'slug-manual-edit': [];
}>();
</script>

<template>
  <div class="space-y-6">
    <label class="block">
      <span class="mb-2 block text-sm font-medium text-stone-700">
        Product name <span class="text-red-700" aria-hidden="true">*</span>
      </span>
      <input
        v-model.trim="validation.name.$model"
        placeholder="e.g. Apple Watch SE"
        :aria-invalid="validation.name.$error"
        class="h-11 w-full rounded-xl border border-stone-200 bg-white px-3.5 text-sm text-stone-800 outline-none transition focus:border-stone-400 focus:ring-4 focus:ring-stone-100"
      />
      <FormErrorMessage>
        {{ getFieldErrorMessage(validation.name) }}
      </FormErrorMessage>
    </label>

    <label class="block">
      <span class="mb-2 block text-sm font-medium text-stone-700">
        Brand <span class="text-red-700" aria-hidden="true">*</span>
      </span>
      <input
        v-model.trim="validation.brand.$model"
        placeholder="e.g. Apple"
        :aria-invalid="validation.brand.$error"
        class="h-11 w-full rounded-xl border border-stone-200 bg-white px-3.5 text-sm text-stone-800 outline-none transition focus:border-stone-400 focus:ring-4 focus:ring-stone-100"
      />
      <FormErrorMessage>
        {{ getFieldErrorMessage(validation.brand) }}
      </FormErrorMessage>
    </label>

    <div class="grid gap-5 sm:grid-cols-2">
      <label class="block">
        <span class="mb-2 block text-sm font-medium text-stone-700">
          Slug <span class="text-red-700" aria-hidden="true">*</span>
        </span>
        <input
          v-model.trim="validation.slug.$model"
          placeholder="apple-watch-se"
          :aria-invalid="validation.slug.$error"
          class="h-11 w-full rounded-xl border border-stone-200 bg-white px-3.5 text-sm text-stone-800 outline-none transition focus:border-stone-400 focus:ring-4 focus:ring-stone-100"
          @input="emit('slug-manual-edit')"
        />
        <FormErrorMessage>
          {{ getFieldErrorMessage(validation.slug) }}
        </FormErrorMessage>
      </label>
      <label class="block">
        <span class="mb-2 block text-sm font-medium text-stone-700">
          Subtitle <span class="text-red-700" aria-hidden="true">*</span>
        </span>
        <input
          v-model.trim="validation.subtitle.$model"
          placeholder="Stay connected and active"
          :aria-invalid="validation.subtitle.$error"
          class="h-11 w-full rounded-xl border border-stone-200 bg-white px-3.5 text-sm text-stone-800 outline-none transition focus:border-stone-400 focus:ring-4 focus:ring-stone-100"
        />
        <FormErrorMessage>
          {{ getFieldErrorMessage(validation.subtitle) }}
        </FormErrorMessage>
      </label>
    </div>

    <div class="grid gap-5 sm:grid-cols-2">
      <label class="block">
        <span class="mb-2 block text-sm font-medium text-stone-700">
          Price <span class="text-red-700" aria-hidden="true">*</span>
        </span>
        <div class="relative">
          <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-stone-400">NPR</span>
          <input
            v-model.number="validation.price.$model"
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            :aria-invalid="validation.price.$error"
            class="h-11 w-full rounded-xl border border-stone-200 bg-white pl-12 pr-3.5 text-sm text-stone-800 outline-none transition focus:border-stone-400 focus:ring-4 focus:ring-stone-100"
          />
        </div>
        <FormErrorMessage>
          {{ getFieldErrorMessage(validation.price) }}
        </FormErrorMessage>
      </label>
      <label class="block">
        <span class="mb-2 block text-sm font-medium text-stone-700">
          Stock quantity <span class="text-red-700" aria-hidden="true">*</span>
        </span>
        <input
          v-model.number="validation.stock.$model"
          type="number"
          min="0"
          step="1"
          placeholder="0"
          :aria-invalid="validation.stock.$error"
          class="h-11 w-full rounded-xl border border-stone-200 bg-white px-3.5 text-sm text-stone-800 outline-none transition focus:border-stone-400 focus:ring-4 focus:ring-stone-100"
        />
        <FormErrorMessage>
          {{ getFieldErrorMessage(validation.stock) }}
        </FormErrorMessage>
      </label>
    </div>

    <div class="grid gap-5 sm:grid-cols-2">
      <fieldset>
        <legend class="mb-2 block text-sm font-medium text-stone-700">
          Categories <span class="text-red-700" aria-hidden="true">*</span>
        </legend>
        <Select v-model="validation.categories.$model" multiple>
          <SelectTrigger
            :aria-invalid="validation.categories.$error"
            class="h-11 w-full rounded-xl border-stone-200 bg-white px-3.5 hover:cursor-pointer"
          >
            <SelectValue placeholder="Select categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Categories</SelectLabel>
              <div
                v-if="categoriesLoading"
                class="flex justify-center items-center py-10 gap-2 text-sm text-stone-500"
                role="status"
              >
                <Spinner class="size-8 text-brand-700" aria-hidden="true" />
                <p class="text-brand-700 font-medium">Loading categories...</p>
              </div>
              <p v-else-if="categoriesError" role="alert" class="text-sm text-red-700">
                {{ categoriesError }}
              </p>
              <template v-else-if="categories.length">
                <SelectItem
                  v-for="category in categories"
                  :key="category.id"
                  :value="category.id"
                  class="hover:bg-stone-100 data-[state=checked]:bg-stone-100 hover:cursor-pointer"
                >
                  {{ category.name }}
                </SelectItem>
              </template>
              <p v-else class="text-sm text-stone-500">No categories available.</p>
            </SelectGroup>
          </SelectContent>
        </Select>
        <FormErrorMessage>
          {{ getFieldErrorMessage(validation.categories) }}
        </FormErrorMessage>
      </fieldset>

      <label class="block">
        <span class="mb-2 block text-sm font-medium text-stone-700">Publishing status</span>
        <Select v-model="publishingStatus">
          <SelectTrigger
            class="h-11 w-full rounded-xl border-stone-200 bg-white px-3.5 text-stone-600 hover:cursor-pointer"
          >
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Status</SelectLabel>
              <SelectItem value="active" class="hover:bg-stone-100 hover:cursor-pointer">
                Active
              </SelectItem>
              <SelectItem value="draft" class="hover:bg-stone-100 hover:cursor-pointer">
                Draft
              </SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </label>
    </div>

    <label class="block">
      <span class="mb-2 block text-sm font-medium text-stone-700">
        Full description <span class="text-red-700" aria-hidden="true">*</span>
      </span>
      <RichTextEditor
        v-model="validation.description.$model"
        :invalid="validation.description.$error"
      />
      <FormErrorMessage>
        {{ getFieldErrorMessage(validation.description) }}
      </FormErrorMessage>
    </label>
  </div>
</template>
