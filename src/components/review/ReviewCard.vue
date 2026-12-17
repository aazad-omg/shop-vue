<script setup lang="ts">
import { htmlToText, sanitizeHtml } from '@/helpers';
import { Check, UserRound } from '@lucide/vue';
import { useTimeAgoIntl } from '@vueuse/core';
import { computed } from 'vue';
import ExpandableText from '../ExpandableText.vue';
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
  <article class="min-w-0 py-6">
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
    <h3 class="mt-2 font-serif font-semibold text-lg leading-snug wrap-break-word sm:line-clamp-1">
      {{ review.title }}
    </h3>
    <ExpandableText
      :text="htmlToText(review.body)"
      :lines="6"
      class="mt-2 text-sm leading-relaxed text-pretty sm:text-justify"
    >
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div class="rich-text" v-html="sanitizeHtml(review.body)" />
    </ExpandableText>
    <p class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
      <span class="inline-flex min-w-0 items-center gap-2 font-medium text-ink">
        <span class="flex size-6 shrink-0 items-center justify-center rounded-full bg-sand">
          <UserRound class="size-4" aria-hidden="true" />
        </span>
        <span class="min-w-0 wrap-break-word">{{ review.author }}</span>
      </span>
      <span v-if="review.verified" class="inline-flex items-center gap-1 text-brand">
        <Check class="size-3.5" aria-hidden="true" />
        Verified purchase
      </span>
    </p>
  </article>
</template>
