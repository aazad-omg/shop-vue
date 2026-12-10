<script setup lang="ts">
import { getFieldErrorMessage } from '@/helpers';
import { Button } from '../ui/button';
import { InputGroup, InputGroupInput } from '../ui/input-group';
import { Label } from '../ui/label';
import PhoneInput from './PhoneInput.vue';
import type { CountryCode } from 'libphonenumber-js';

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
      <div>
        <Label for="name" class="py-2 text-lg text-brand-900">
          Name <span class="text-destructive" aria-hidden="true">*</span>
        </Label>
        <InputGroup
          class="has-[[data-slot=input-group-control]:focus-visible]:border-amber-500 has-[[data-slot=input-group-control]:focus-visible]:ring-amber-500/30"
        >
          <InputGroupInput
            id="name"
            v-model.trim="profileValidation.name.$model"
            name="name"
            type="text"
            autocomplete="name"
            placeholder="Enter your name"
            data-slot="input-group-control"
            class="text-stone-900"
            :aria-invalid="profileValidation.name.$error"
          />
        </InputGroup>
        <p
          v-if="profileValidation.name.$error"
          class="mt-1.5 text-sm font-medium text-destructive"
          role="alert"
        >
          {{ getFieldErrorMessage(profileValidation.name) }}
        </p>
      </div>
      <div>
        <Label for="email" class="py-2 text-lg text-brand-900">
          Email <span class="text-destructive" aria-hidden="true">*</span>
        </Label>
        <InputGroup
          class="cursor-not-allowed has-[[data-slot=input-group-control]:focus-visible]:border-amber-500 has-[[data-slot=input-group-control]:focus-visible]:ring-amber-500/30"
        >
          <InputGroupInput
            id="email"
            v-model.trim="profileValidation.email.$model"
            name="email"
            type="email"
            autocomplete="email"
            placeholder="Enter your email"
            data-slot="input-group-control"
            class="disabled:text-brand-900"
            disabled
            :aria-invalid="profileValidation.email.$error"
          />
        </InputGroup>
        <p
          v-if="profileValidation.email.$error"
          class="mt-1.5 text-sm font-medium text-destructive"
          role="alert"
        >
          {{ getFieldErrorMessage(profileValidation.email) }}
        </p>
      </div>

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
        <p
          v-if="profileValidation.phone.$error"
          id="phone-error"
          class="mt-1.5 text-sm font-medium text-destructive"
          role="alert"
        >
          {{ getFieldErrorMessage(profileValidation.phone) }}
        </p>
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
