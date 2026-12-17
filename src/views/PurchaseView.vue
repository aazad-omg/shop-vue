<script setup lang="ts">
import { DeliveryInformationForm, OrderSummaryCard } from '@/components/purchase';
import { Progress } from '@/components/ui/progress';
import { ROUTES } from '@/constants';
import { useAuthStore, useCartStore, useNotificationStore, useUiStore } from '@/stores';
import { ShoppingCart } from '@lucide/vue';
import { onMounted, onUnmounted, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { toast } from 'vue-sonner';

const cart = useCartStore();
const uiStore = useUiStore();
const authStore = useAuthStore();
const notifications = useNotificationStore();

const orderPlaced = ref(false);
const trackingStep = ref(0);
const trackingSteps = [{ title: 'Checkout' }, { title: 'Processing' }, { title: 'Delivered' }];
const fullName = ref('');
let loadingTimeout: ReturnType<typeof setTimeout> | undefined;

onMounted(() => {
  uiStore.startSpinner();
  loadingTimeout = setTimeout(() => {
    uiStore.stopSpinner();
  }, 2000);
});

const cleanupTimers = () => {
  if (loadingTimeout) clearTimeout(loadingTimeout);
};

onUnmounted(() => {
  cleanupTimers();
  uiStore.stopSpinner();
});

const submitOrder = (delivery: { fullName: string }) => {
  if (!cart.hasSelection) return;

  fullName.value = delivery.fullName;
  const purchasedIds = cart.selectedItems.map((item) => item.product.id);
  const userId = authStore.authUser?.id;
  cleanupTimers();
  uiStore.startSpinner();
  loadingTimeout = setTimeout(() => {
    uiStore.stopSpinner();
    purchasedIds.forEach((id) => cart.removeFromCart(id));
    orderPlaced.value = true;
    trackingStep.value = 1;
    if (userId && authStore.isAuth && authStore.authUser?.id === userId) {
      notifications.addDemoOrder();
    }
    toast.success('Your order has been placed', {});
  }, 2000);
};
</script>

<template>
  <main class="min-h-screen bg-amber-50 px-4 py-5 sm:px-8 sm:py-5">
    <div class="mx-auto max-w-6xl">
      <header class="mt-2 border-b border-stone-200 pb-2 sm:mt-2 sm:pb-5">
        <p class="text-xs font-bold tracking-[0.18em] text-amber-800 uppercase">Order details</p>
        <div class="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 class="text-3xl font-extrabold tracking-tight text-brand sm:text-4xl">Checkout</h1>
          </div>
        </div>
      </header>

      <div
        v-if="orderPlaced || cart.selectedItems.length > 0"
        class="mx-auto mt-7 max-w-3xl px-3 pt-3"
      >
        <div class="relative">
          <Progress
            :model-value="(trackingStep / (trackingSteps.length - 1)) * 100"
            :aria-label="`Order progress: ${trackingSteps[trackingStep]?.title}`"
            class="bg-stone-200 **:data-[slot=progress-indicator]:bg-brand **:data-[slot=progress-indicator]:duration-700"
          />
          <span
            v-for="(step, index) in trackingSteps"
            :key="step.title"
            aria-hidden="true"
            class="absolute top-1/2 flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-xs font-bold transition-colors"
            :class="index <= trackingStep ? 'bg-brand text-white' : 'bg-stone-200 text-stone-500'"
            :style="{ left: `${(index / (trackingSteps.length - 1)) * 100}%` }"
          >
            {{ index + 1 }}
          </span>
        </div>
        <ol class="mt-4 flex justify-between" aria-label="Order progress steps">
          <li
            v-for="(step, index) in trackingSteps"
            :key="step.title"
            class="w-1/3 text-center text-xs font-semibold sm:text-sm"
            :class="index <= trackingStep ? 'text-brand' : 'text-stone-500'"
            :aria-current="index === trackingStep ? 'step' : undefined"
          >
            {{ step.title }}
          </li>
        </ol>
      </div>

      <div
        v-if="!orderPlaced && cart.selectedItems.length === 0"
        class="mx-auto mt-10 max-w-xl rounded-2xl border border-stone-200 bg-white px-6 py-12 text-center shadow-sm sm:px-10"
      >
        <div
          class="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-100 text-brand"
        >
          <ShoppingCart :size="24" aria-hidden="true" />
        </div>
        <h2 class="mt-5 text-xl font-bold text-stone-900">Your cart is empty</h2>
        <p class="mt-2 text-sm leading-6 text-stone-600">
          Find something you love, then come back here to complete your order.
        </p>
        <RouterLink
          :to="{ name: ROUTES.HOME }"
          class="mt-6 inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
        >
          Explore products
        </RouterLink>
      </div>

      <section
        v-else-if="orderPlaced"
        aria-labelledby="tracking-title"
        class="mx-auto mt-10 max-w-3xl rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm sm:p-9"
      >
        <p class="text-xs font-bold tracking-[0.16em] text-amber-800 uppercase">
          Demo order tracking
        </p>
        <h2
          id="tracking-title"
          class="mt-2 text-2xl font-extrabold tracking-tight text-brand sm:text-3xl"
        >
          Track your order
        </h2>
        <p class="mt-2 text-sm leading-6 text-stone-600">
          Thanks, {{ fullName }}. Follow your order as it moves through each delivery stage.
        </p>

        <RouterLink
          :to="{ name: ROUTES.HOME }"
          class="mt-8 inline-flex min-h-11 items-center justify-center rounded-md bg-brand px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
        >
          Continue shopping
        </RouterLink>
      </section>

      <div v-else class="mt-7 grid items-start gap-6 lg:mt-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8">
        <DeliveryInformationForm @submit="submitOrder" />

        <OrderSummaryCard
          :items="cart.selectedItems"
          :subtotal="cart.selectedSubTotal"
          @remove="cart.removeFromCart"
        />
      </div>
    </div>
  </main>
</template>
