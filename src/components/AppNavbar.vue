<script setup lang="ts">
import { Button } from '@/components/ui/button';
import { CartDrawer } from '@/components/cart';
import { useCartDrawer } from '@/composables';
import { ROUTES } from '@/constants';
import { useAuthStore, useCartStore } from '@/stores';
import { Moon, ShoppingCart, Sun } from '@lucide/vue';
import { RouterLink } from 'vue-router';
import AccountDropdown from './AccountDropdown.vue';
import NotificationPopover from './NotificationPopover.vue';
import ProductSearch from './ProductSearch.vue';
import ShopLogo from './ShopLogo.vue';

const cart = useCartStore();
const isCartOpen = useCartDrawer();
const authStore = useAuthStore();

defineProps<{ showDarkModeToggle: boolean }>();
const darkMode = defineModel<boolean>('darkMode', { required: true });
</script>

<template>
  <nav
    class="sticky top-0 z-45 w-full border-b border-stone-200 bg-white/95 text-stone-800 shadow-sm backdrop-blur dark:border-dark-border dark:bg-dark-canvas dark:text-dark-text"
  >
    <div
      class="mx-auto grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 px-4 py-3 sm:px-6 md:grid-cols-[auto_minmax(0,1fr)_auto] md:gap-x-6 lg:gap-x-8 lg:px-8"
    >
      <RouterLink :to="{ name: ROUTES.HOME }" class="min-w-0">
        <ShopLogo />
      </RouterLink>

      <ProductSearch />

      <div
        class="col-start-2 row-start-1 flex shrink-0 items-center justify-self-end gap-1 sm:gap-2 md:col-start-3 md:gap-3 lg:gap-4"
      >
        <RouterLink
          v-if="authStore.isAdmin"
          :to="{ name: ROUTES.ADMIN_DASHBOARD }"
          class="text-xl font-semibold text-brand-900 dark:text-dark-text"
        >
          Admin
        </RouterLink>

        <Button
          v-if="showDarkModeToggle"
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Dark mode"
          :aria-pressed="darkMode"
          @click="darkMode = !darkMode"
        >
          <Sun v-if="darkMode" class="size-7" aria-hidden="true" />
          <Moon v-else class="size-7" aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          class="relative"
          aria-label="Open cart"
          @click="isCartOpen = true"
        >
          <ShoppingCart class="size-7 text-brand dark:text-dark-on-brand" :stroke-width="2.5" />
          <span
            v-if="cart.itemCount > 0"
            class="absolute right-0 top-0 flex size-4 items-center justify-center rounded-full bg-red-500 text-xs text-white"
            aria-hidden="true"
          >
            {{ cart.itemCount }}
          </span>
        </Button>
        <NotificationPopover v-if="authStore.isAuth" />

        <RouterLink
          v-if="!authStore.isAuth"
          :to="{ name: ROUTES.LOGIN }"
          class="rounded-full px-3 py-2 text-xl font-semibold transition-colors hover:bg-stone-100 dark:text-dark-text dark:hover:bg-dark-secondary"
        >
          Log in
        </RouterLink>
        <AccountDropdown v-else />
      </div>
    </div>
  </nav>

  <CartDrawer />
</template>
