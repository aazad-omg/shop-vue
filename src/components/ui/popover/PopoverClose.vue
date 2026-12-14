<script setup lang="ts">
import type { PrimitiveProps } from "reka-ui"
import { PopoverClose } from "reka-ui"

const props = defineProps<PrimitiveProps>()
</script>

<template>
  <PopoverClose
    data-slot="popover-close"
    v-bind="props"
  >
    <slot />
  </PopoverClose>
</template>
