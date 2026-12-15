<script setup lang="ts">
import FormErrorMessage from '@/components/FormErrorMessage.vue';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { ProductImageThumbnail } from '@/types';
import { X } from '@lucide/vue';
import { ref } from 'vue';

defineProps<{
  maxImages: number;
  thumbnails: ProductImageThumbnail[];
  imageError: string;
  isDragging: boolean;
}>();

const emit = defineEmits<{
  select: [event: Event];
  drop: [event: DragEvent];
  'update:isDragging': [isDragging: boolean];
}>();

const imageInput = ref<HTMLInputElement | null>(null);
</script>

<template>
  <div>
    <span class="mb-2 block text-sm font-medium text-stone-700">
      Product image <span class="text-red-700" aria-hidden="true">*</span>
    </span>
    <input
      ref="imageInput"
      class="sr-only"
      type="file"
      multiple
      accept="image/jpeg,image/png,image/webp"
      aria-label="Choose product images"
      @change="emit('select', $event)"
    />
    <div
      class="flex min-h-80 flex-col items-center justify-center gap-6 rounded-xl border-2 border-dashed p-8 transition-colors"
      :class="
        isDragging ? 'border-stone-500 bg-stone-50' : 'border-stone-200 hover:border-stone-400'
      "
      @dragover.prevent="emit('update:isDragging', true)"
      @dragleave.prevent="emit('update:isDragging', false)"
      @drop.prevent="emit('drop', $event)"
    >
      <div class="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left">
        <div>
          <p class="text-base font-medium text-stone-900">Drag and drop an image here, or</p>
          <Button
            type="button"
            variant="outline"
            class="mt-3 h-10 px-4 text-sm font-semibold text-stone-900"
            @click="imageInput?.click()"
          >
            Choose file
          </Button>
          <p class="mt-3 text-sm text-stone-600">
            JPG, PNG, or WebP. Up to {{ maxImages }} images, 2 MB each.
          </p>
        </div>
      </div>
      <ul
        v-if="thumbnails.length"
        aria-label="Selected product images"
        class="grid w-full grid-cols-3 gap-3 sm:grid-cols-6"
      >
        <li v-for="(image, index) in thumbnails" :key="image.key" class="group relative">
          <Dialog>
            <DialogTrigger as-child>
              <Button
                type="button"
                variant="ghost"
                :aria-label="`Preview product image ${index + 1}`"
                class="block h-auto w-full rounded-lg p-0 focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-600"
              >
                <img
                  :src="image.src"
                  :alt="`Product image ${index + 1}`"
                  class="aspect-square w-full rounded-lg border border-stone-200 object-cover"
                />
              </Button>
            </DialogTrigger>
            <DialogContent
              class="border-0 bg-transparent text-white shadow-none sm:max-w-3xl **:data-[slot=dialog-close]:bg-transparent! **:data-[slot=dialog-close]:text-white!"
            >
              <DialogHeader>
                <DialogTitle class="break-all pr-8">
                  {{ image.name.trim() || `Product image ${index + 1}` }}
                </DialogTitle>
                <DialogDescription class="sr-only">
                  Preview of product image {{ index + 1 }}.
                </DialogDescription>
              </DialogHeader>

              <img
                :src="image.src"
                :alt="`Product image ${index + 1}`"
                class="max-h-[70vh] w-full rounded-lg object-contain"
              />
            </DialogContent>
          </Dialog>
          <Button
            type="button"
            variant="destructive"
            size="icon-xs"
            :aria-label="`Remove product image ${index + 1}`"
            class="absolute -top-2 -right-2 rounded-full opacity-0 shadow transition-opacity focus-visible:opacity-100 group-hover:opacity-100 hover:bg-destructive"
            @click.stop="image.onRemove()"
          >
            <X aria-hidden="true" :stroke-width="3.5" />
          </Button>
          <span v-if="index === 0" class="mt-1 block text-center text-xs text-stone-500">
            Primary
          </span>
        </li>
      </ul>
    </div>

    <FormErrorMessage>
      {{ imageError }}
    </FormErrorMessage>
  </div>
</template>
