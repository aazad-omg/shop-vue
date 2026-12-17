<script setup lang="ts">
import { Progress } from '@/components/ui/progress';
import { computed } from 'vue';

interface ProgressStep {
  title: string;
}

const props = withDefaults(
  defineProps<{
    currentStep?: number;
    steps?: readonly ProgressStep[];
  }>(),
  {
    currentStep: 0,
    steps: () => [{ title: 'Checkout' }, { title: 'Processing' }, { title: 'Delivered' }],
  },
);

const safeStep = computed(() => {
  if (props.steps.length === 0) return 0;
  return Math.min(Math.max(props.currentStep, 0), props.steps.length - 1);
});
const progressValue = computed(() =>
  props.steps.length > 1 ? (safeStep.value / (props.steps.length - 1)) * 100 : 100,
);
</script>

<template>
  <div class="mx-auto mt-7 max-w-3xl px-3 pt-3">
    <div class="relative">
      <Progress
        :model-value="progressValue"
        :aria-label="`Order progress: ${steps[safeStep]?.title}`"
        class="bg-stone-200 **:data-[slot=progress-indicator]:bg-brand **:data-[slot=progress-indicator]:duration-700"
      />
      <span
        v-for="(step, index) in steps"
        :key="step.title"
        aria-hidden="true"
        class="absolute top-1/2 flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-xs font-bold transition-colors"
        :class="index <= safeStep ? 'bg-brand text-white' : 'bg-stone-200 text-stone-500'"
        :style="{ left: `${steps.length > 1 ? (index / (steps.length - 1)) * 100 : 0}%` }"
      >
        {{ index + 1 }}
      </span>
    </div>

    <ol class="mt-4 flex justify-between" aria-label="Order progress steps">
      <li
        v-for="(step, index) in steps"
        :key="step.title"
        class="flex-1 text-center text-xs font-semibold sm:text-sm"
        :class="index <= safeStep ? 'text-brand' : 'text-stone-500'"
        :aria-current="index === safeStep ? 'step' : undefined"
      >
        {{ step.title }}
      </li>
    </ol>
  </div>
</template>
