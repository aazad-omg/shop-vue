<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { ROUTES } from '@/constants';
import AccountDropdown from './AccountDropdown.vue';
import ShopLogo from './ShopLogo.vue';
</script>

<template>
  <header
    class="sticky top-0 z-45 w-full border-b border-stone-200 bg-white/95 text-stone-800 shadow-sm backdrop-blur"
  >
    <nav
      aria-label="Admin header"
      class="mx-auto flex w-full items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8"
    >
      <RouterLink
        :to="{ name: ROUTES.ADMIN_DASHBOARD }"
        class="flex min-w-0 items-center gap-2 font-extrabold text-brand"
      >
        <ShopLogo />
        <span
          class="ml-1 hidden border-l border-stone-300 pl-3 text-xl font-semibold text-brand-900 sm:inline"
        >
          Admin
        </span>
      </RouterLink>

      <div class="flex shrink-0 items-center gap-2 sm:gap-4">
        <RouterLink
          :to="{ name: ROUTES.HOME }"
          class="rounded-md px-3 py-2 text-xl font-semibold text-brand-900 transition-colors hover:bg-stone-100 hover:text-brand"
        >
          Back to shop
        </RouterLink>
        <AccountDropdown />
      </div>
    </nav>
  </header>
</template>
