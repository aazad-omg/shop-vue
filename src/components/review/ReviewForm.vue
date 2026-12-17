<script setup lang="ts">
import { getFieldErrorMessage, htmlToText } from '@/helpers';
import { Star } from '@lucide/vue';
import useVuelidate from '@vuelidate/core';
import { helpers, maxLength, minLength, required } from '@vuelidate/validators';
import { reactive, ref, useId } from 'vue';
import FormErrorMessage from '../FormErrorMessage.vue';
import RichTextEditor from '../RichTextEditor.vue';
import { Button } from '../ui/button';
import { Card } from '../ui/card';

const form = reactive({
  rating: null as number | null,
  title: '',
  body: '',
});

const rules = {
  rating: { required: helpers.withMessage('Please provide a rating.', required) },
  title: {
    required: helpers.withMessage('Please enter a title.', required),
    minLength: helpers.withMessage('Review title must be at least 4 characters.', minLength(4)),
    maxLength: helpers.withMessage('Review title must not exceed 50 characters.', maxLength(50)),
  },
  body: {
    required: helpers.withMessage(
      'Please enter a review.',
      (value: string) => htmlToText(value).trim().length > 0,
    ),
    minLength: helpers.withMessage(
      'Product review must be at least 4 characters.',
      (value: string) => htmlToText(value).trim().length >= 4,
    ),
    maxLength: helpers.withMessage(
      'Product review must not exceed 2000 characters.',
      (value: string) => htmlToText(value).trim().length <= 2000,
    ),
  },
};

const v$ = useVuelidate(rules, form);
const hoveredRating = ref<number | null>(null);
const isSubmitting = ref(false);
const formId = useId();
const ratingName = `review-rating-${formId}`;

const emit = defineEmits<{
  submit: [review: { rating: number; title: string; body: string }];
}>();

const handleSubmit = async () => {
  if (isSubmitting.value) return;
  isSubmitting.value = true;
  try {
    const isValid = await v$.value.$validate();
    if (!isValid || form.rating === null) return;
    emit('submit', { rating: form.rating, title: form.title.trim(), body: form.body });
    form.rating = null;
    form.title = '';
    form.body = '';
    hoveredRating.value = null;
    v$.value.$reset();
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <Card
    class="min-w-0 gap-0 rounded-2xl border-line bg-surface p-4 shadow-none sm:p-6 md:p-8"
    :aria-labelledby="`review-form-title-${formId}`"
  >
    <h3 :id="`review-form-title-${formId}`" class="font-serif text-xl">Write a review</h3>
    <p class="mt-1 text-sm">Reviews are temporary and will disappear when you leave this page.</p>

    <form novalidate @submit.prevent="handleSubmit">
      <fieldset
        class="mt-6"
        :aria-describedby="v$.rating.$error ? `review-rating-error-${formId}` : undefined"
      >
        <legend class="text-sm font-medium">Your rating</legend>
        <div class="mt-2 flex gap-1" @mouseleave="hoveredRating = null">
          <label
            v-for="value in 5"
            :key="value"
            class="cursor-pointer"
            @mouseenter="hoveredRating = value"
          >
            <input
              v-model="v$.rating.$model"
              class="peer sr-only"
              type="radio"
              :name="ratingName"
              :value="value"
              :aria-invalid="v$.rating.$error"
              required
            />
            <span
              class="block rounded-md p-1 peer-focus-visible:ring-2 peer-focus-visible:ring-brand"
            >
              <Star
                class="size-6"
                :class="value <= (hoveredRating ?? form.rating ?? 0) ? 'text-clay' : 'text-line'"
                fill="currentColor"
                stroke-width="0"
                aria-hidden="true"
              />
            </span>
            <span class="sr-only">{{ value }} out of 5 stars</span>
          </label>
        </div>
        <FormErrorMessage v-if="v$.rating.$error" :id="`review-rating-error-${formId}`">
          {{ getFieldErrorMessage(v$.rating) }}
        </FormErrorMessage>
      </fieldset>

      <div class="mt-6 grid grid-cols-1 gap-5">
        <div class="grid min-w-0 gap-1.5">
          <label :for="`review-title-${formId}`" class="text-sm font-medium">Title</label>
          <input
            :id="`review-title-${formId}`"
            v-model.trim="v$.title.$model"
            type="text"
            placeholder="The short version"
            class="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm"
            :aria-invalid="v$.title.$error"
            :aria-describedby="v$.title.$error ? `review-title-error-${formId}` : undefined"
            required
            @blur="v$.title.$touch()"
          />
          <FormErrorMessage v-if="v$.title.$error" :id="`review-title-error-${formId}`">
            {{ getFieldErrorMessage(v$.title) }}
          </FormErrorMessage>
        </div>

        <div class="grid min-w-0 grid-cols-1 gap-1.5">
          <label :for="`review-body-${formId}`" class="text-sm font-medium">Review</label>
          <RichTextEditor
            v-model="v$.body.$model"
            class="min-w-0 wrap-break-word"
            :invalid="v$.body.$error"
          />

          <FormErrorMessage v-if="v$.body.$error" :id="`review-body-error-${formId}`">
            {{ getFieldErrorMessage(v$.body) }}
          </FormErrorMessage>
        </div>
      </div>

      <Button
        type="submit"
        class="mt-6 w-full rounded-full bg-brand px-6 py-4 text-sm font-medium text-canvas hover:bg-brand disabled:opacity-60"
        :disabled="isSubmitting"
      >
        Post review
      </Button>
    </form>
  </Card>
</template>
