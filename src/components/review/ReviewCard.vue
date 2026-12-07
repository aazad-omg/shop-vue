<script setup lang="ts">
import { sanitizeHtml } from '@/helpers';
import { Check, UserRound } from '@lucide/vue';
import { useTimeAgoIntl } from '@vueuse/core';
import { computed } from 'vue';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import RatingStars from './RatingStars.vue';

const props = defineProps<{
  review: {
    rating: number;
    date: string;
    title: string;
    body: string;
    author: string;
    verified: boolean;
  };
}>();

const postedOn = useTimeAgoIntl(() => props.review.date);
const fullPostedOn = computed(() =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(props.review.date)),
);
</script>

<template>
  <article class="py-6">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <RatingStars :rating="review.rating" />
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger as-child class="cursor-pointer">
            <time :datetime="review.date" tabindex="0" class="text-xs">{{ postedOn }}</time>
          </TooltipTrigger>
          <TooltipContent>{{ fullPostedOn }}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
    <h3 class="mt-2 font-serif font-semibold text-lg leading-snug">{{ review.title }}</h3>
    <!-- eslint-disable-next-line vue/no-v-html -->
    <div
      class="rich-text mt-2 text-sm leading-relaxed text-pretty"
      v-html="sanitizeHtml(review.body)"
    />
    <p class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
      <span class="inline-flex items-center gap-2 font-medium text-ink">
        <span class="flex size-6 items-center justify-center rounded-full bg-sand">
          <UserRound class="size-4" aria-hidden="true" />
        </span>
        {{ review.author }}
      </span>
      <span v-if="review.verified" class="inline-flex items-center gap-1 text-brand">
        <Check class="size-3.5" aria-hidden="true" />
        Verified purchase
      </span>
    </p>
  </article>
</template>

<!-- implement first the UI only for product review and form -->
<!-- then create the new table in supabase -->
<!-- finally implement full functionality  -->
