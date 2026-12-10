<script setup lang="ts">
import { computed, ref } from 'vue';
import { CarouselItem } from '@/components/ui/carousel';
import ShopVueCarousel from '../ShopVueCarousel.vue';
import ProductImageZoom from './ProductImageZoom.vue';

const props = defineProps<{
  images: string[];
  alt: string;
}>();

const slides = computed(() => (props.images.length ? props.images : ['']));
const isZooming = ref(false);
</script>

<template>
  <div class="relative w-full" :class="{ 'z-10': isZooming }">
    <ShopVueCarousel
      :opts="{
        loop: slides.length > 1,
        showArrows: slides.length > 1,
        showDots: slides.length > 1,
      }"
      :carousel-class="isZooming ? '[&_[data-slot=carousel-content]]:overflow-visible' : ''"
      content-class="ml-0"
    >
      <template #default="{ selectedIndex }">
        <CarouselItem
          v-for="(image, index) in slides"
          :key="`${index}-${image}`"
          class="pl-0"
          :class="{ invisible: isZooming && index !== selectedIndex }"
        >
          <ProductImageZoom
            :src="image"
            :alt="`${alt} (image ${index + 1} of ${slides.length})`"
            class="aspect-square w-full"
            @zooming-change="isZooming = $event"
          />
        </CarouselItem>
      </template>

      <template #indicators="{ selectedIndex, scrollTo }">
        <div v-if="slides.length > 1" class="mt-3 flex items-center justify-center gap-2">
          <button
            v-for="(_, index) in slides"
            :key="index"
            type="button"
            class="size-2.5 rounded-full transition-colors"
            :class="index === selectedIndex ? 'bg-brand' : 'bg-stone-300 hover:bg-stone-400'"
            :aria-label="`Show image ${index + 1}`"
            :aria-current="index === selectedIndex"
            @click="scrollTo(index)"
          />
        </div>
      </template>
    </ShopVueCarousel>
  </div>
</template>
