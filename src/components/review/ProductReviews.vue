<script setup lang="ts">
import { Star } from '@lucide/vue';
import ReviewForm from './ReviewForm.vue';
</script>

<template>
  <section id="customer-reviews" class="mt-16 border-t border-stone-200 pt-10 sm:mt-20">
    <div class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16">
      <div>
        <p class="text-sm font-semibold uppercase tracking-wide text-amber-800">
          Customer feedback
        </p>
        <h2 class="mt-2 text-2xl font-bold text-stone-900 sm:text-3xl">Reviews &amp; ratings</h2>
        <div class="mt-6 rounded-xl border border-stone-200 bg-white p-6">
          <div class="flex items-center gap-1 text-stone-300" aria-hidden="true">
            <Star v-for="star in 5" :key="star" :size="20" />
          </div>
          <p class="mt-4 font-semibold text-stone-900">Reviews are not available yet</p>
          <p class="mt-1 text-sm leading-6 text-stone-600">
            Customer ratings and reviews will appear here when the feature is available.
          </p>
        </div>
      </div>

      <ReviewForm />
    </div>
  </section>
</template>
