<script setup lang="ts">
import { getFieldErrorMessage } from '@/helpers';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import ValidatedInput from '../ValidatedInput.vue';
import PhoneInput from './PhoneInput.vue';
import type { CountryCode } from 'libphonenumber-js';
import FormErrorMessage from '../FormErrorMessage.vue';

const phoneCountry = defineModel<CountryCode>('phoneCountry', { required: true });

defineProps<{
  isLoading: boolean;
  profileValidation: {
    name: { $model: string; $error: boolean; $errors: { $message: unknown }[] };
    email: { $model: string; $error: boolean; $errors: { $message: unknown }[] };
    phone: {
      $model: string;
      $error: boolean;
      $errors: { $message: unknown }[];
      $touch: () => void;
    };
    $anyDirty: boolean;
  };
}>();

defineEmits<{ submit: [] }>();
</script>

<template>
  <!-- eslint-disable vue/no-mutating-props -- Vuelidate's $model setters update the parent form. -->
  <form class="border-b border-stone-200 pb-4" novalidate @submit.prevent="$emit('submit')">
    <div class="grid gap-x-6 sm:grid-cols-2">
      <ValidatedInput
        id="name"
        v-model="profileValidation.name.$model"
        label="Name"
        type="text"
        autocomplete="name"
        placeholder="Enter your name"
        input-class="text-stone-900"
        required
        trim
        :validation="profileValidation.name"
      />
      <ValidatedInput
        id="email"
        v-model="profileValidation.email.$model"
        label="Email"
        type="email"
        autocomplete="email"
        placeholder="Enter your email"
        required
        disabled
        trim
        :validation="profileValidation.email"
      />

      <div class="mb-4">
        <Label for="phone" class="py-2 text-lg text-brand-900">Phone numbers</Label>
        <PhoneInput
          id="phone"
          v-model="profileValidation.phone.$model"
          v-model:country="phoneCountry"
          :invalid="profileValidation.phone.$error"
          :described-by="profileValidation.phone.$error ? 'phone-error' : undefined"
          @update:country="profileValidation.phone.$model && profileValidation.phone.$touch()"
        />

        <FormErrorMessage>
          {{ getFieldErrorMessage(profileValidation.phone) }}
        </FormErrorMessage>
      </div>
    </div>
    <Button
      type="submit"
      :disabled="isLoading || !profileValidation.$anyDirty"
      class="bg-brand-900 py-5 transition-transform disabled:pointer-events-auto disabled:hover:cursor-not-allowed active:scale-[0.98] sm:px-8"
    >
      Save changes
    </Button>
  </form>
  <!-- eslint-enable vue/no-mutating-props -->
</template>
