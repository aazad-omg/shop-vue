<script setup lang="ts">
import { Button } from '@/components/ui/button';
import { useCategories, useProductImages, useProducts } from '@/composables';
import { generateSlug } from '@/helpers';
import {
  createProduct,
  getPublicImageUrl,
  removeImage,
  updateProduct,
  uploadImage,
} from '@/services';
import { useUiStore } from '@/stores';
import {
  productBrandRules,
  productCategoryRules,
  productDescriptionRules,
  productNameRules,
  productPriceRules,
  productSlugRules,
  productStockRules,
  productSubtitleRules,
} from '@/validations/common';
import useVuelidate from '@vuelidate/core';
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { toast } from 'vue-sonner';
import AdminProductDetailsFields from './AdminProductDetailsFields.vue';
import AdminProductImageField from './AdminProductImageField.vue';
import { ROUTES } from '@/constants';

const props = defineProps<{
  mode: 'create' | 'edit';
}>();

const route = useRoute();
const router = useRouter();
const isSubmitting = ref(false);
const submitError = ref('');
const {
  MAX_PRODUCT_IMAGES,
  existingImageUrls,
  removedImageUrls,
  selectedImages,
  imageError,
  isDraggingImage,
  totalImageCount,
  handleImageSelection,
  handleImageDrop,
  imageThumbnails,
  removeStoredImages,
} = useProductImages();
const {
  categories: categoryOptions,
  isLoading: categoriesLoading,
  error: categoriesError,
  fetchCategories,
} = useCategories();
const { fetchProductById, isLoading: productLoading, error: productError } = useProducts();

const uiStore = useUiStore();
watch(
  () => categoriesLoading.value || productLoading.value,
  (loading) => {
    if (loading) uiStore.startSpinner();
    else uiStore.stopSpinner();
  },
);
// the composables reset their loading flags on unmount, after this watcher has stopped
onUnmounted(() => uiStore.stopSpinner());
const categories = computed(() =>
  categoryOptions.value.filter(
    (category): category is typeof category & { id: string } =>
      Boolean(category.slug) && Boolean(category.id),
  ),
);

const form = reactive({
  name: '',
  slug: '',
  subtitle: '',
  brand: '',
  categories: [] as string[],
  price: null as number | null,
  stock: null as number | null,
  is_active: true,
  description: '',
});

const isSlugManuallyEdited = ref(false);

watch(
  () => form.name,
  (name) => {
    if (!isSlugManuallyEdited.value) form.slug = generateSlug(name);
  },
  { flush: 'sync' },
);

const markSlugAsManuallyEdited = () => {
  isSlugManuallyEdited.value = true;
};

onMounted(async () => {
  const [, product] = await Promise.all([
    fetchCategories(),
    props.mode === 'edit' ? fetchProductById(String(route.params.id ?? '')) : Promise.resolve(null),
  ]);

  if (!product) return;

  form.name = product.name;
  existingImageUrls.value = [...product.images];
  form.slug = product.slug;
  form.subtitle = product.subtitle;
  form.brand = product.brand ?? '';
  form.price = product.price;
  form.stock = product.stock ?? null;
  form.is_active = product.is_active ?? true;
  form.description = product.description;
  form.categories = product.categories.map((category) => category.id);
});

const publishingStatus = computed({
  get: () => (form.is_active ? 'active' : 'draft'),
  set: (value) => {
    form.is_active = value === 'active';
  },
});

const rules = {
  name: productNameRules,
  slug: productSlugRules,
  subtitle: productSubtitleRules,
  brand: productBrandRules,
  categories: productCategoryRules,
  price: productPriceRules,
  stock: productStockRules,
  description: productDescriptionRules,
};

const v$ = useVuelidate(rules, form);

const handleSubmit = async () => {
  if (imageError.value) return;

  if (!totalImageCount()) {
    imageError.value = 'Please add a product image.';
    return;
  }

  const isValid = await v$.value.$validate();
  if (!isValid || form.price === null || form.stock === null) return;

  isSubmitting.value = true;
  submitError.value = '';

  const uploadedImagePaths: string[] = [];
  let productSaved = false;
  try {
    const newImageUrls: string[] = [];
    for (const { file } of selectedImages.value) {
      const path = await uploadImage(file, { bucket: 'products' });
      uploadedImagePaths.push(path);
      newImageUrls.push(getPublicImageUrl('products', path));
    }

    const productInput = {
      images: [...existingImageUrls.value, ...newImageUrls],
      name: form.name.trim(),
      slug: form.slug.trim(),
      subtitle: form.subtitle.trim(),
      brand: form.brand.trim(),
      categories: form.categories,
      price: form.price,
      stock: form.stock,
      is_active: form.is_active,
      description: form.description.trim(),
    };

    if (props.mode === 'edit') {
      await updateProduct({ ...productInput, id: route.params.id as string });
      toast.success('Product updated successfully');
    } else {
      await createProduct(productInput);
      toast.success('Product added successfully');
    }
    productSaved = true;
    await removeStoredImages(removedImageUrls.value);
    await router.push({ name: ROUTES.ADMIN_PRODUCTS });
  } catch (error) {
    if (uploadedImagePaths.length && !productSaved) {
      for (const path of uploadedImagePaths) {
        try {
          await removeImage('products', path);
        } catch (cleanupError) {
          console.error('Could not remove uploaded product image:', cleanupError);
        }
      }
    }
    submitError.value =
      error instanceof Error
        ? error.message
        : `Failed to ${props.mode === 'edit' ? 'update' : 'create'} product`;
    toast.error(submitError.value);
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <form novalidate @submit.prevent="handleSubmit">
    <p v-if="productLoading" role="status" class="text-sm text-stone-500">Loading product...</p>
    <p v-else-if="productError" role="alert" class="text-sm text-red-700">
      Could not load product: {{ productError }}
    </p>
    <section class="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-7">
      <div class="mb-7">
        <h2 class="text-base font-semibold text-stone-900">Product information</h2>
        <p class="mt-1 text-sm text-stone-500">
          Enter the details customers will see in your store.
        </p>
      </div>

      <div class="space-y-6">
        <AdminProductImageField
          :max-images="MAX_PRODUCT_IMAGES"
          :thumbnails="imageThumbnails"
          :image-error="imageError"
          :is-dragging="isDraggingImage"
          @select="handleImageSelection"
          @drop="handleImageDrop"
          @update:is-dragging="isDraggingImage = $event"
        />
        <AdminProductDetailsFields
          :validation="v$"
          :categories="categories"
          :categories-loading="categoriesLoading"
          :categories-error="categoriesError"
          v-model:publishing-status="publishingStatus"
          @slug-manual-edit="markSlugAsManuallyEdited"
        />
      </div>
    </section>

    <div class="mt-6 flex flex-col-reverse justify-between gap-3 sm:flex-row">
      <RouterLink
        :to="{ name: ROUTES.ADMIN_PRODUCTS }"
        class="inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold text-stone-600 transition hover:bg-stone-100"
      >
        Cancel
      </RouterLink>
      <Button
        type="submit"
        :disabled="isSubmitting || productLoading"
        class="rounded-xl bg-stone-900 px-5 py-2.5 hover:bg-stone-700"
      >
        {{ isSubmitting ? 'Creating...' : mode === 'edit' ? 'Save changes' : 'Create product' }}
      </Button>
    </div>
  </form>
</template>
