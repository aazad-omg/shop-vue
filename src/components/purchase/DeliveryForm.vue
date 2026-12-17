<script setup lang="ts">
import FormErrorMessage from '@/components/FormErrorMessage.vue';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getFieldErrorMessage } from '@/helpers';
import { addressRules, emailRules, nameRules } from '@/validations/common';
import useVuelidate from '@vuelidate/core';
import { computed, reactive } from 'vue';

const emit = defineEmits<{
  submit: [
    data: {
      fullName: string;
      email: string;
      address: string;
      instructions: string;
    },
  ];
}>();

const deliveryFormState = reactive({
  fullName: '',
  email: '',
  address: '',
  instructions: '',
});

const rules = computed(() => ({
  fullName: nameRules,
  email: emailRules,
  address: addressRules,
}));

const v$ = useVuelidate(rules, deliveryFormState);

const submitForm = async () => {
  const isValid = await v$.value.$validate();
  if (!isValid) return;

  emit('submit', { ...deliveryFormState });
};
</script>

<template>
  <Card class="gap-0 rounded-2xl border-stone-200/80 bg-white p-0 shadow-sm">
    <form novalidate class="p-5 sm:p-8" @submit.prevent="submitForm">
      <div class="flex items-center gap-3">
        <span
          class="flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-sm font-bold text-amber-900"
          aria-hidden="true"
        >
          1
        </span>
        <div>
          <h2 class="text-lg font-bold text-stone-900 sm:text-xl">Delivery information</h2>
          <p class="mt-0.5 text-sm text-stone-500">Where should we send your order?</p>
        </div>
      </div>

      <div class="mt-4 grid gap-y-2">
        <label class="grid gap-2 text-sm font-semibold text-stone-700" for="full-name">
          Full name
          <input
            id="full-name"
            name="full-name"
            autocomplete="name"
            v-model.trim="deliveryFormState.fullName"
            placeholder="e.g. Alex Morgan"
            :aria-invalid="v$.fullName.$error"
            @blur="v$.fullName.$touch()"
            class="h-12 rounded-lg border border-stone-300 bg-stone-50/50 px-3.5 text-base font-normal text-stone-900 outline-none transition focus:border-amber-600 focus:bg-white focus:ring-4 focus:ring-amber-100"
          />
          <FormErrorMessage>
            {{ getFieldErrorMessage(v$.fullName) }}
          </FormErrorMessage>
        </label>

        <label class="grid gap-2 text-sm font-semibold text-stone-700" for="email">
          Email address
          <input
            id="email"
            name="email"
            type="email"
            autocomplete="email"
            v-model.trim="deliveryFormState.email"
            placeholder="you@example.com"
            :aria-invalid="v$.email.$error"
            @blur="v$.email.$touch()"
            class="h-12 rounded-lg border border-stone-300 bg-stone-50/50 px-3.5 text-base font-normal text-stone-900 outline-none transition focus:border-amber-600 focus:bg-white focus:ring-4 focus:ring-amber-100"
          />
          <FormErrorMessage>
            {{ getFieldErrorMessage(v$.email) }}
          </FormErrorMessage>
        </label>

        <label class="grid gap-2 text-sm font-semibold text-stone-700" for="address">
          Delivery address
          <textarea
            id="address"
            name="address"
            autocomplete="street-address"
            v-model.trim="deliveryFormState.address"
            rows="3"
            placeholder="Street, city, and any helpful delivery details"
            :aria-invalid="v$.address.$error"
            @blur="v$.address.$touch()"
            class="resize-y rounded-lg border border-stone-300 bg-stone-50/50 px-3.5 py-3 text-base font-normal text-stone-900 outline-none transition focus:border-amber-600 focus:bg-white focus:ring-4 focus:ring-amber-100"
          />
          <FormErrorMessage>
            {{ getFieldErrorMessage(v$.address) }}
          </FormErrorMessage>
        </label>

        <label class="grid gap-2 text-sm font-semibold text-stone-700" for="instructions">
          <span class="flex items-center gap-1">
            Delivery instructions
            <span class="font-normal text-stone-500">(optional)</span>
          </span>
          <textarea
            id="instructions"
            name="instructions"
            v-model.trim="deliveryFormState.instructions"
            rows="3"
            placeholder="e.g. Leave the package at the front desk"
            class="resize-y rounded-lg border border-stone-300 bg-stone-50/50 px-3.5 py-3 text-base font-normal text-stone-900 outline-none transition focus:border-amber-600 focus:bg-white focus:ring-4 focus:ring-amber-100"
          />
        </label>
      </div>

      <Button
        type="submit"
        class="mt-7 min-h-12 w-full rounded-lg bg-brand px-5 tracking-wide hover:bg-amber-800"
      >
        Continue with order
      </Button>
    </form>
    <aside
      role="note"
      aria-label="Demo notice"
      class="mx-8 mb-4 rounded-xl border border-amber-200 bg-amber-100/70 px-4 py-3 text-sm leading-6 text-amber-950"
    >
      <strong>Demo checkout:</strong> purchases and delivery are simulated. No real order will be
      placed or shipped.
    </aside>
  </Card>
</template>
