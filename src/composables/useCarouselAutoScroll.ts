import type { CarouselApi } from '@/components/ui/carousel';
import { onMounted, onUnmounted, ref, type Ref } from 'vue';

export function useCarouselAutoScroll(api: Ref<CarouselApi | undefined>, intervalMs = 4000) {
  let interval: ReturnType<typeof setInterval> | null = null;

  const start = () => {
    if (!api.value) return;
    interval = setInterval(() => {
      api.value?.scrollNext();
    }, intervalMs);
  };

  const pause = () => {
    if (interval) clearInterval(interval);
  };

  const resume = () => {
    pause();
    start();
  };

  onMounted(() => {
    start();
  });

  onUnmounted(() => {
    pause();
  });

  return { pause, resume };
}
