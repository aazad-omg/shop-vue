<script setup lang="ts">
import { useRouter } from 'vue-router';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants';

const router = useRouter();
</script>

<template>
  <main class="flex min-h-screen flex-col items-center justify-center gap-4">
    <h1 class="text-4xl font-bold">404</h1>

    <p class="text-gray-600">Sorry, the page you're looking for doesn't exist.</p>

    <Button class="rounded bg-blue-600 px-4 py-2 text-white" @click="router.push(ROUTES.HOME)">
      Back to Home
    </Button>
  </main>
</template>
