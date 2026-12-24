<script setup lang="ts">
import AppNavbar from '@/components/AppNavbar.vue';
import AppFooter from '@/components/AppFooter.vue';
import { ROUTES } from '@/constants';
import { useStorage } from '@vueuse/core';
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const isHome = computed(() => route.name === ROUTES.HOME);
const darkMode = useStorage('home-dark-mode', false);
</script>

<template>
  <div :class="{ dark: isHome && darkMode }">
    <AppNavbar v-model:dark-mode="darkMode" :show-dark-mode-toggle="isHome" />
    <main>
      <RouterView />
    </main>
    <AppFooter />
  </div>
</template>
