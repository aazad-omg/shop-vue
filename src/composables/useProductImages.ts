import { validateImageFile } from '@/helpers';
import { getImagePathFromPublicUrl, removeImage } from '@/services';
import type { ProductImageThumbnail } from '@/types';
import { computed, onUnmounted, ref } from 'vue';

const MAX_PRODUCT_IMAGES = 4;

export function useProductImages() {
  const imageInput = ref<HTMLInputElement | null>(null);
  const existingImageUrls = ref<string[]>([]);
  const removedImageUrls = ref<string[]>([]);
  const selectedImages = ref<{ file: File; url: string }[]>([]);
  const imageError = ref('');
  const isDraggingImage = ref(false);

  const totalImageCount = () => existingImageUrls.value.length + selectedImages.value.length;

  const addImageFiles = (files: File[]) => {
    const skipped: string[] = [];

    for (const file of files) {
      if (totalImageCount() >= MAX_PRODUCT_IMAGES) {
        skipped.push(`${file.name} (You can upload up to ${MAX_PRODUCT_IMAGES} images.)`);
        continue;
      }
      try {
        validateImageFile(file);
      } catch (error: unknown) {
        const reason = error instanceof Error ? error.message : 'Invalid image file.';
        skipped.push(`${file.name} (${reason})`);
        continue;
      }
      selectedImages.value.push({ file, url: URL.createObjectURL(file) });
    }

    imageError.value = skipped.length ? `Skipped: ${skipped.join('; ')}` : '';
  };

  const handleImageSelection = (event: Event) => {
    const input = event.currentTarget;
    if (!(input instanceof HTMLInputElement)) return;

    addImageFiles(Array.from(input.files ?? []));
    input.value = '';
  };

  const handleImageDrop = (event: DragEvent) => {
    isDraggingImage.value = false;
    addImageFiles(Array.from(event.dataTransfer?.files ?? []));
  };

  const removeImageAt = (index: number) => {
    const [removed] = selectedImages.value.splice(index, 1);
    if (removed) URL.revokeObjectURL(removed.url);
  };

  const removeExistingImageAt = (index: number) => {
    const [removed] = existingImageUrls.value.splice(index, 1);
    if (removed) removedImageUrls.value.push(removed);
  };

  const imageThumbnails = computed<ProductImageThumbnail[]>(() => [
    ...existingImageUrls.value.map((url, index) => ({
      key: url,
      src: url,
      name: '',
      onRemove: () => removeExistingImageAt(index),
    })),
    ...selectedImages.value.map(({ file, url }, index) => ({
      key: url,
      src: url,
      name: file.name,
      onRemove: () => removeImageAt(index),
    })),
  ]);

  const revokeImagePreviews = () => {
    selectedImages.value.forEach(({ url }) => URL.revokeObjectURL(url));
    selectedImages.value = [];
  };

  onUnmounted(revokeImagePreviews);

  const removeStoredImages = async (urls: string[]) => {
    for (const url of urls) {
      const path = getImagePathFromPublicUrl('products', url);
      if (!path) continue;
      try {
        await removeImage('products', path);
      } catch (removeError) {
        console.error('Could not remove replaced product image:', removeError);
      }
    }
  };

  return {
    MAX_PRODUCT_IMAGES,
    imageInput,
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
  };
}
