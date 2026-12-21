<script setup lang="ts">
import { LayoutDashboard, Package, Tags } from '@lucide/vue';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@/components/ui/sidebar';
import { ROUTES } from '@/constants';

const navigation = [
  { label: 'Overview', name: ROUTES.ADMIN_DASHBOARD, icon: LayoutDashboard },
  { label: 'Products', name: ROUTES.ADMIN_PRODUCTS, icon: Package },
  { label: 'Categories', name: ROUTES.ADMIN_CATEGORIES, icon: Tags },
];
</script>

<template>
  <SidebarProvider
    class="mx-auto min-h-0 w-fit max-w-full shrink-0 lg:sticky lg:top-28 lg:mx-0 lg:max-h-[calc(100dvh-7rem)] lg:w-72 lg:self-start"
  >
    <Sidebar collapsible="none" role="complementary" class="w-full bg-transparent lg:min-h-0">
      <SidebarContent class="overflow-visible lg:overflow-y-auto">
        <SidebarGroup class="p-0">
          <SidebarGroupLabel
            as="p"
            class="mb-3 h-auto px-3 text-xs font-semibold uppercase tracking-[0.16em] text-stone-400"
          >
            Workspace
          </SidebarGroupLabel>
          <nav aria-label="Admin navigation" class="overflow-x-auto p-2">
            <SidebarMenu class="w-max flex-row gap-2 lg:w-full lg:flex-col">
              <SidebarMenuItem v-for="item in navigation" :key="item.name" class="shrink-0">
                <SidebarMenuButton
                  as-child
                  :is-active="typeof $route.name === 'string' && $route.name.startsWith(item.name)"
                  class="h-auto gap-3 rounded-xl border border-transparent px-3 py-2.5 text-lg font-medium text-brand-900 transition-colors hover:bg-stone-100 hover:text-stone-950 data-[active=true]:border-stone-200 data-[active=true]:bg-white data-[active=true]:text-stone-950 data-[active=true]:shadow-sm"
                >
                  <RouterLink :to="{ name: item.name }">
                    <component :is="item.icon" class="size-4" :stroke-width="1.8" />
                    <span>{{ item.label }}</span>
                  </RouterLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </nav>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  </SidebarProvider>
</template>
