<script setup lang="ts">
import AdminNavbar from '@/components/AdminNavbar.vue';
import AppFooterCompact from '@/components/AppFooterCompact.vue';
import AdminSideBar from '@/components/admin/AdminSideBar.vue';
</script>

<template>
  <div class="min-h-screen bg-stone-50">
    <AdminNavbar />

    <div
      class="flex w-full flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:gap-10 lg:px-8 lg:py-10"
    >
      <AdminSideBar />

      <main class="min-w-0 flex-1">
        <RouterView />
      </main>
    </div>
    <AppFooterCompact />
  </div>
</template>
