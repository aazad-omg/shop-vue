<script setup lang="ts">
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import ProductCardSkeleton from './ProductCardSkeleton.vue';
</script>

<template>
  <section class="grid gap-4 md:grid-cols-2 md:gap-14" aria-label="Loading product">
    <Skeleton class="hidden aspect-square w-full md:block" />
    <Card
      aria-hidden="true"
      class="h-fit gap-0 rounded-xl border-0 bg-transparent p-6 shadow-none sm:p-8"
    >
      <Skeleton class="h-4 w-2/5" />
      <div class="mt-2 space-y-2">
        <Skeleton class="h-10 w-4/5" />
        <Skeleton class="h-10 w-3/5" />
      </div>
      <div class="mt-4 flex flex-wrap gap-2">
        <Skeleton class="h-6 w-20 rounded-full" />
        <Skeleton class="h-6 w-24 rounded-full" />
      </div>
      <Skeleton class="mt-6 aspect-square w-full md:hidden" />
      <Skeleton class="mt-7 h-9 w-28" />
      <Card class="mt-6 gap-4 rounded-lg border-stone-200 bg-white p-4 shadow-none sm:p-5">
        <div class="space-y-2">
          <Skeleton class="h-4 w-3/5" />
          <Skeleton class="h-4 w-2/5" />
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <Skeleton class="h-12 w-28" />
          <Skeleton class="h-12 w-36" />
        </div>
        <Skeleton class="h-14 w-full" />
      </Card>
      <div class="mt-8 space-y-3 border-t border-stone-200 pt-6">
        <Skeleton class="h-5 w-2/5" />
        <Skeleton class="h-4 w-full" />
        <Skeleton class="h-4 w-4/5" />
        <Skeleton class="h-4 w-3/5" />
      </div>
    </Card>
  </section>

  <section class="mt-20" aria-label="Loading recommended products">
    <h2 class="text-2xl font-bold text-stone-900">You might also like</h2>
    <div class="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <ProductCardSkeleton v-for="index in 4" :key="index" />
    </div>
  </section>
</template>
