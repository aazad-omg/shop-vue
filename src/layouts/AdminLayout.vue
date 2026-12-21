<script setup lang="ts">
import { LayoutDashboard, Package, Tags } from '@lucide/vue';
import AdminNavbar from '@/components/AdminNavbar.vue';
import AppFooterCompact from '@/components/AppFooterCompact.vue';
import { ROUTES } from '@/constants';

const navigation = [
  { label: 'Overview', name: ROUTES.ADMIN_DASHBOARD, icon: LayoutDashboard },
  { label: 'Products', name: ROUTES.ADMIN_PRODUCTS, icon: Package },
  { label: 'Categories', name: ROUTES.ADMIN_CATEGORIES, icon: Tags },
];
</script>

<template>
  <div class="min-h-screen bg-stone-50">
    <AdminNavbar />

    <div
      class="flex w-full flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:gap-10 lg:px-8 lg:py-10"
    >
      <aside class="mx-auto shrink-0 lg:w-72">
        <p class="mb-3 px-3 text-xs font-semibold uppercase tracking-[0.16em] text-stone-400">
          Workspace
        </p>
        <nav aria-label="Admin navigation" class="flex gap-2 overflow-x-auto lg:flex-col p-2">
          <RouterLink
            v-for="item in navigation"
            :key="item.name"
            :to="{ name: item.name }"
            class="flex shrink-0 items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-lg font-medium text-brand-900 transition-colors hover:bg-stone-100 hover:text-stone-950"
            :class="{
              'border-stone-200 bg-white text-stone-950 shadow-sm': (
                $route.name as string
              )?.startsWith(item.name),
            }"
            active-class="border-stone-200 bg-white text-stone-950 shadow-sm"
            exact-active-class="border-stone-200 bg-white text-stone-950 shadow-sm"
          >
            <component :is="item.icon" class="size-4" :stroke-width="1.8" />
            {{ item.label }}
          </RouterLink>
        </nav>
      </aside>

      <main class="min-w-0 flex-1">
        <RouterView />
      </main>
    </div>
    <AppFooterCompact />
  </div>
</template>
