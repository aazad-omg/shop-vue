<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { Button } from './ui/button';

const props = withDefaults(
  defineProps<{
    text: string;
    threshold?: number;
    lines?: number;
  }>(),
  { threshold: 150, lines: 3 },
);

const expanded = ref(false);
const isLong = computed(() => props.text.length > props.threshold);

watch(
  () => props.text,
  () => {
    expanded.value = false;
  },
);
</script>

<template>
  <div>
    <div
      class="wrap-break-word"
      :class="{ clamped: isLong && !expanded }"
      :style="{ '--lines': lines }"
    >
      <slot>{{ text }}</slot>
    </div>
    <Button
      v-if="isLong"
      type="button"
      variant="link"
      class="mt-1 h-auto p-0 text-brand"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      {{ expanded ? 'Show less' : 'Show more' }}
    </Button>
  </div>
</template>

<style scoped>
.clamped {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: var(--lines);
  line-clamp: var(--lines);
  overflow: hidden;
}
</style>
