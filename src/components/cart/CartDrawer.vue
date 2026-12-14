<script setup lang="ts">
import { Button } from '@/components/ui/button';
import ConfirmationDialog from '@/components/ConfirmationDialog.vue';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Label } from '@/components/ui/label';
import {
  NumberField,
  NumberFieldContent,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
} from '@/components/ui/number-field';
import { useCartDrawer } from '@/composables';
import { ROUTES } from '@/constants';
import { handleImageFallback } from '@/helpers';
import { useCartStore } from '@/stores';
import type { Product } from '@/types';
import { NepaliRupee, Trash2, XIcon } from '@lucide/vue';
import { computed, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';

const cart = useCartStore();
const isOpen = useCartDrawer();
const { fallbackImage, handleImageError } = handleImageFallback();
const productToRemove = ref<Product | null>(null);
const removeDialogConfig = computed(() => ({
  title: 'Remove item from cart?',
  description: `Remove "${productToRemove.value?.name ?? ''}" from your cart?`,
  confirmLabel: 'Remove item',
}));

watch(isOpen, (open) => {
  if (!open) productToRemove.value = null;
});

const confirmRemove = () => {
  if (productToRemove.value) {
    cart.removeFromCart(productToRemove.value.id);
    productToRemove.value = null;
  }
};

const handleInteractOutside = (event: Event) => {
  const target = event.target;
  if (target instanceof HTMLElement && target.closest('[data-sonner-toaster]')) {
    event.preventDefault();
  }
};
</script>

<template>
  <!-- direction="right" -->
  <Drawer swipe-direction="right" v-model:open="isOpen">
    <DrawerContent
      :show-close-button="false"
      class="max-w-md! gap-0! rounded-none! border-0! p-0! flex flex-col bg-white shadow-2xl"
      @interact-outside="handleInteractOutside"
    >
      <DrawerHeader class="flex-row justify-between border-0 border-stone-200 px-5 py-4">
        <div>
          <DrawerTitle class="text-xl font-bold text-stone-900"> Your cart </DrawerTitle>
          <p v-if="cart.itemCount > 0" class="mt-0.5 text-sm text-stone-500">
            {{ cart.itemCount }} {{ cart.itemCount === 1 ? 'item' : 'items' }}
          </p>
        </div>
        <DrawerDescription class="sr-only">
          Review items in your cart, update quantities, or continue to checkout.
        </DrawerDescription>
        <DrawerClose as-child>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close cart"
            class="size-9 rounded-md text-stone-600 hover:bg-stone-100"
          >
            <XIcon class="size-5" />
          </Button>
        </DrawerClose>
      </DrawerHeader>

      <label
        v-if="cart.items.length > 0"
        class="flex items-center gap-3 border-b border-stone-200 px-5 py-3 text-sm font-medium text-stone-700"
      >
        <input
          type="checkbox"
          class="size-5 accent-brand-700"
          :checked="cart.allSelected"
          @change="cart.toggleSelectAll"
        />
        Select all ({{ cart.selectedItems.length }} of {{ cart.items.length }})
      </label>

      <div
        v-if="cart.items.length === 0"
        class="flex flex-1 flex-col items-center justify-center px-6 text-center"
      >
        <p class="text-lg font-semibold text-stone-900">Your cart is empty</p>
        <p class="mt-1 text-sm text-stone-500">Find something you love and add it here.</p>
        <RouterLink
          :to="{ name: ROUTES.HOME }"
          class="mt-5 rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-800"
        >
          Continue shopping
        </RouterLink>
      </div>

      <ul v-else class="flex-1 divide-y divide-stone-200 overflow-y-auto px-5">
        <li v-for="item in cart.items" :key="item.product.id" class="flex gap-4 py-5">
          <input
            type="checkbox"
            class="size-5 shrink-0 self-center accent-brand-700"
            :checked="cart.isSelected(item.product.id)"
            :aria-label="`Select ${item.product.name}`"
            @change="cart.toggleSelected(item.product.id)"
          />
          <img
            :src="item.product.images[0] || fallbackImage"
            :alt="item.product.name"
            class="size-20 shrink-0 rounded-md object-cover"
            @error="handleImageError"
          />
          <div class="min-w-0 flex-1">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="truncate font-semibold text-stone-900">{{ item.product.name }}</p>
                <p class="mt-1 line-clamp-2 text-sm text-stone-500">
                  {{ item.product.subtitle }}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                :aria-label="`Remove ${item.product.name} from cart`"
                class="size-8 shrink-0 rounded-md text-stone-500 hover:bg-red-50 hover:text-red-700"
                @click="productToRemove = item.product"
              >
                <Trash2 class="size-4" />
              </Button>
            </div>
            <div class="mt-3 flex items-center justify-between">
              <NumberField
                :id="`cart-quantity-${item.product.id}`"
                :model-value="item.quantity"
                :min="1"
                class="w-28"
                @update:model-value="
                  (value) =>
                    value !== undefined &&
                    value !== item.quantity &&
                    cart.updateQuantity(item.product.id, value)
                "
              >
                <Label :for="`cart-quantity-${item.product.id}`" class="sr-only">
                  {{ item.product.name }} quantity
                </Label>
                <NumberFieldContent>
                  <NumberFieldDecrement
                    :aria-label="`Decrease ${item.product.name} quantity`"
                    class="p-2"
                  />
                  <NumberFieldInput
                    readonly
                    class="h-8 border-stone-300 bg-white px-9 font-medium"
                  />
                  <NumberFieldIncrement
                    :aria-label="`Increase ${item.product.name} quantity`"
                    class="p-2"
                  />
                </NumberFieldContent>
              </NumberField>
              <p class="flex items-center font-semibold text-stone-900">
                <NepaliRupee :size="15" :stroke-width="2.5" />
                {{ (item.product.price * item.quantity).toFixed(2) }}
              </p>
            </div>
          </div>
        </li>
      </ul>

      <DrawerFooter v-if="cart.items.length > 0" class="border-t border-stone-200 px-5 py-5">
        <div class="flex items-center justify-between text-base font-semibold text-stone-900">
          <span>Subtotal</span>
          <span class="flex items-center">
            <NepaliRupee :size="17" :stroke-width="2.5" />
            {{ cart.selectedSubTotal.toFixed(2) }}
          </span>
        </div>
        <p class="mt-1 text-sm text-stone-500">Shipping and taxes calculated at checkout.</p>
        <RouterLink
          :to="{ name: ROUTES.PURCHASE }"
          :class="{ 'pointer-events-none opacity-50': !cart.hasSelection }"
          :aria-disabled="!cart.hasSelection"
          class="mt-4 flex min-h-11 gap-1 items-center justify-center rounded-md bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-amber-800"
          @click="!cart.hasSelection && $event.preventDefault()"
          >Proceed to checkout
          <span v-if="cart.selectedItems.length > 0">({{ cart.selectedItems.length }})</span>
        </RouterLink>
        <Button
          type="button"
          variant="ghost"
          class="mt-3 w-full py-1 text-stone-600 hover:text-stone-900"
          @click="isOpen = false"
        >
          Continue shopping
        </Button>
      </DrawerFooter>
      <ConfirmationDialog
        :open="productToRemove !== null"
        :config="removeDialogConfig"
        overlay-class="bg-black/5"
        @update:open="!$event && (productToRemove = null)"
        @confirm="confirmRemove"
      />
    </DrawerContent>
  </Drawer>
</template>
