<script setup lang="ts">
import FormErrorMessage from '@/components/FormErrorMessage.vue';
import RichTextEditor from '@/components/RichTextEditor.vue';
import ValidatedInput from '@/components/ValidatedInput.vue';
import CategoryMultiSelect from '@/components/admin/CategoryMultiSelect.vue';
import { InputGroupAddon } from '@/components/ui/input-group';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getFieldErrorMessage } from '@/helpers';
import type { Category, ProductValidation } from '@/types/product';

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
    <ValidatedInput
      id="product-name"
      v-model="validation.name.$model"
      label="Product name"
      placeholder="e.g. Apple Watch SE"
      :validation="validation.name"
      required
      trim
    />

    <ValidatedInput
      id="product-brand"
      v-model="validation.brand.$model"
      label="Brand"
      placeholder="e.g. Apple"
      :validation="validation.brand"
      required
      trim
    />

    <div class="grid gap-5 sm:grid-cols-2">
      <ValidatedInput
        id="product-slug"
        v-model="validation.slug.$model"
        label="Slug"
        placeholder="apple-watch-se"
        :validation="validation.slug"
        required
        trim
        @input="emit('slug-manual-edit')"
      />

      <ValidatedInput
        id="product-subtitle"
        v-model="validation.subtitle.$model"
        label="Subtitle"
        placeholder="Stay connected and active"
        :validation="validation.subtitle"
        required
        trim
      />
    </div>

    <div class="grid gap-5 sm:grid-cols-2">
      <ValidatedInput
        id="product-price"
        v-model="validation.price.$model"
        label="Price"
        type="number"
        placeholder="0.00"
        :validation="validation.price"
        required
      >
        <template #prefix>
          <InputGroupAddon>NPR</InputGroupAddon>
        </template>
      </ValidatedInput>

      <ValidatedInput
        id="product-stock"
        v-model="validation.stock.$model"
        label="Stock quantity"
        type="number"
        placeholder="0"
        :validation="validation.stock"
        required
      />
    </div>

    <div class="grid gap-5 sm:grid-cols-2">
      <fieldset class="min-w-0">
        <legend id="product-categories-label" class="mb-2 block text-sm font-medium text-stone-700">
          Categories <span class="text-red-700" aria-hidden="true">*</span>
        </legend>
        <CategoryMultiSelect
          v-model="validation.categories.$model"
          :categories="categories"
          :loading="categoriesLoading"
          :error="categoriesError"
          :invalid="validation.categories.$error"
        />
        <FormErrorMessage id="product-categories-error">
          {{ getFieldErrorMessage(validation.categories) }}
        </FormErrorMessage>
      </fieldset>

      <label class="block">
        <span class="mb-2 block text-sm font-medium text-stone-700">Publishing status</span>
        <Select v-model="publishingStatus">
          <SelectTrigger
            class="w-full rounded-xl border-stone-200 px-3.5 text-stone-600 hover:cursor-pointer"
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
