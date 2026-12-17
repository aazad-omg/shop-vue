<script setup lang="ts">
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { handleImageFallback } from '@/helpers';
import type { CartItem } from '@/types';
import { NepaliRupee, Trash2 } from '@lucide/vue';

defineProps<{
  items: CartItem[];
  subtotal: number;
}>();

const emit = defineEmits<{
  remove: [productId: string];
}>();

const { fallbackImage, handleImageError } = handleImageFallback();
</script>

<template>
  <Card
    role="region"
    aria-labelledby="order-summary-title"
    class="gap-0 overflow-hidden rounded-2xl border-stone-200/80 bg-white py-0 shadow-sm"
  >
    <div class="border-b border-stone-200 bg-stone-50/80 px-5 py-5 sm:px-7">
      <p class="text-xs font-bold tracking-[0.16em] text-amber-800 uppercase">Order summary</p>
      <h2 id="order-summary-title" class="mt-1 text-lg font-bold text-stone-900 sm:text-xl">
        Your items
      </h2>
    </div>
    <div class="p-5 sm:p-7">
      <ul class="divide-y divide-stone-100">
        <li
          v-for="item in items"
          :key="item.product.id"
          class="flex gap-3 py-4 first:pt-0 last:pb-0 sm:gap-4"
        >
          <img
            :src="item.product.images[0] || fallbackImage"
            :alt="item.product.name"
            class="size-18 shrink-0 rounded-xl bg-stone-100 object-cover ring-1 ring-stone-900/5"
            @error="handleImageError"
          />
          <div class="flex min-w-0 flex-1 flex-col justify-center">
            <p class="font-semibold leading-5 text-stone-900">{{ item.product.name }}</p>
            <p class="mt-1 text-xs text-stone-500">
              {{ item.quantity }} ×
              <span class="inline-flex items-center"
                ><NepaliRupee :size="12" :stroke-width="2.5" />{{
                  item.product.price.toFixed(2)
                }}</span
              >
            </p>
            <p class="mt-1.5 flex items-center text-sm font-bold text-stone-900">
              <NepaliRupee :size="14" :stroke-width="2.5" />
              {{ (item.product.price * item.quantity).toFixed(2) }}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            :aria-label="`Remove ${item.product.name} from order`"
            class="size-9 shrink-0 self-center text-stone-400 hover:bg-red-50 hover:text-red-700"
            @click="emit('remove', item.product.id)"
          >
            <Trash2 class="size-4" aria-hidden="true" />
          </Button>
        </li>
      </ul>

      <div class="mt-6 space-y-3 border-t border-stone-200 pt-5 text-sm">
        <div class="flex justify-between text-stone-600">
          <span>Subtotal</span>
          <span class="flex items-center font-medium text-stone-900">
            <NepaliRupee :size="14" :stroke-width="2.5" />
            {{ subtotal.toFixed(2) }}
          </span>
        </div>
        <div class="flex justify-between text-stone-600">
          <span>Shipping</span>
          <span class="font-medium text-emerald-700">Free</span>
        </div>
        <div
          class="mt-4 flex justify-between rounded-xl bg-amber-50 px-4 py-4 text-base font-bold text-stone-900"
        >
          <span>Total</span>
          <span class="flex items-center">
            <NepaliRupee :size="17" :stroke-width="2.5" />
            {{ subtotal.toFixed(2) }}
          </span>
        </div>
      </div>
    </div>
  </Card>
</template>
