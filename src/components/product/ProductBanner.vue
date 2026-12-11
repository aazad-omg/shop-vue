<script setup lang="ts">
import { CarouselItem } from '@/components/ui/carousel';
import { PRODUCT_BANNER_SLIDES } from '@/constants';
import ShopVueCarousel from '../ShopVueCarousel.vue';
</script>

<template>
  <div class="mb-10">
    <ShopVueCarousel
      :opts="{
        loop: true,
        showArrows: true,
        showDots: true,
        arrowsOnHover: true,
        autoScroll: true,
      }"
      carousel-class="relative"
      content-class="ml-0"
    >
      <CarouselItem v-for="(slide, index) in PRODUCT_BANNER_SLIDES" :key="index" class="pl-0">
        <img
          v-if="slide.image"
          :src="slide.image"
          :alt="slide.alt"
          loading="lazy"
          class="size-full rounded-lg object-contain"
        />
      </CarouselItem>

      <template #indicators="{ selectedIndex, scrollTo }">
        <div class="absolute inset-x-0 bottom-3 flex items-center justify-center gap-2">
          <button
            v-for="(_, index) in PRODUCT_BANNER_SLIDES"
            :key="index"
            type="button"
            class="size-2.5 rounded-full transition-colors"
            :class="index === selectedIndex ? 'bg-white' : 'bg-white/50 hover:bg-white/80'"
            :aria-label="`Show banner ${index + 1}`"
            :aria-current="index === selectedIndex"
            @click="scrollTo(index)"
          />
        </div>
      </template>
    </ShopVueCarousel>
  </div>
</template>
