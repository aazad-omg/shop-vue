import type { CarouselApi } from '@/components/ui/carousel';
import { onMounted, onUnmounted, ref, type Ref } from 'vue';

export function useCarouselAutoScroll(
  api: Ref<CarouselApi | undefined>,
  intervalMs = 4000,
  enabled = true,
) {
  let interval: ReturnType<typeof setInterval> | null = null;
  // refactor pending scroll rendering at once while switching tabs
  const start = () => {
    if (!enabled || !api.value) return;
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
