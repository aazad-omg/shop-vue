<script setup lang="ts">
import type { CarouselApi } from '@/components/ui/carousel'
import { computed, ref } from 'vue'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import ProductImageZoom from './ProductImageZoom.vue'

const props = defineProps<{
  images: string[]
  alt: string
}>()

// Show the placeholder through ProductImageZoom when a product has no images
const slides = computed(() => (props.images.length ? props.images : ['']))
const selectedIndex = ref(0)
// The carousel viewport clips slides, so it is unclipped only while zooming to let the zoom panel show
const isZooming = ref(false)
let api: CarouselApi | undefined

const onInitApi = (carouselApi: CarouselApi) => {
  api = carouselApi
  carouselApi?.on('select', () => {
    selectedIndex.value = carouselApi.selectedScrollSnap()
  })
}

const scrollTo = (index: number) => api?.scrollTo(index)
</script>

<template>
  <div class="relative w-full">
    <Carousel
      :opts="{ loop: slides.length > 1 }"
      :class="isZooming ? '[&_[data-slot=carousel-content]]:overflow-visible' : ''"
      @init-api="onInitApi"
    >
      <CarouselContent class="ml-0">
        <CarouselItem
          v-for="(image, index) in slides"
          :key="`${index}-${image}`"
          class="pl-0"
          :class="isZooming && index !== selectedIndex ? 'invisible' : ''"
        >
          <ProductImageZoom
            :src="image"
            :alt="`${alt} (image ${index + 1} of ${slides.length})`"
            :zoom-disabled="index !== selectedIndex"
            class="aspect-square w-full"
            @zooming-change="isZooming = $event"
          />
        </CarouselItem>
      </CarouselContent>

      <template v-if="slides.length > 1">
        <CarouselPrevious
          class="top-1/2 left-3 z-10 bg-white/80 md:-left-12 md:bg-transparent"
        />
        <CarouselNext
          class="top-1/2 right-3 z-10 bg-white/80 md:-right-12 md:bg-transparent"
        />
      </template>
    </Carousel>

    <div
      v-if="slides.length > 1"
      class="mt-3 flex items-center justify-center gap-2"
    >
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
  </div>
</template>
