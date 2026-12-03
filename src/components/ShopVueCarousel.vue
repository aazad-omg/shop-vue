<script setup lang="ts">
import type { CarouselApi } from '@/components/ui/carousel';
import {
  Carousel,
  CarouselContent,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { useCarouselAutoScroll } from '@/composables';
import { ref } from 'vue';

type CarouselOptions = {
  loop?: boolean;
  showArrows?: boolean;
  showDots?: boolean;
  arrowsOnHover?: boolean;
  autoScroll?: boolean;
  autoScrollInterval?: number;
  indicatorColor?: 'white' | 'brand' | 'stone';
};

const props = withDefaults(
  defineProps<{
    opts?: CarouselOptions;
    carouselClass?: string;
    contentClass?: string;
  }>(),
  {
    opts: () => ({
      loop: true,
      showArrows: true,
      showDots: true,
      arrowsOnHover: false,
      autoScroll: false,
      autoScrollInterval: 5000,
      indicatorColor: 'white',
    }),
  },
);

const selectedIndex = ref(0);
const isHovering = ref(false);
const api = ref<CarouselApi | undefined>();

const { pause, resume } = useCarouselAutoScroll(
  api,
  props.opts.autoScrollInterval,
  props.opts.autoScroll ?? false,
);

const onInitApi = (carouselApi: CarouselApi) => {
  api.value = carouselApi;
  carouselApi?.on('select', () => {
    selectedIndex.value = carouselApi.selectedScrollSnap();
  });
};

const scrollTo = (index: number) => api.value?.scrollTo(index);

const handleHoverStart = () => {
  isHovering.value = true;
  if (props.opts.autoScroll) pause();
};

const handleHoverEnd = () => {
  isHovering.value = false;
  if (props.opts.autoScroll) resume();
};

defineExpose({ api, selectedIndex });
</script>

<template>
  <div @mouseenter="handleHoverStart" @mouseleave="handleHoverEnd" class="relative w-full">
    <Carousel :opts="{ loop: opts.loop }" :class="carouselClass" @init-api="onInitApi">
      <CarouselContent :class="contentClass">
        <slot :selected-index="selectedIndex" />
      </CarouselContent>

      <template v-if="opts.showArrows">
        <CarouselPrevious
          v-if="!opts.arrowsOnHover || isHovering"
          class="top-1/2 left-3 z-10 bg-white/80"
        />
        <CarouselNext
          v-if="!opts.arrowsOnHover || isHovering"
          class="top-1/2 right-3 z-10 bg-white/80"
        />
      </template>
    </Carousel>

    <slot
      name="indicators"
      :selected-index="selectedIndex"
      :scroll-to="scrollTo"
      :is-hovering="isHovering"
    />
  </div>
</template>
