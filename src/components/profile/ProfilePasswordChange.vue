<script setup lang="ts">
import { getFieldErrorMessage } from '@/helpers';
import { Eye, EyeOff } from '@lucide/vue';
import { ref, watch } from 'vue';
import PasswordStrengthIndicator from '../PasswordStrengthIndicator.vue';
import { Button } from '../ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '../ui/input-group';
import { Label } from '../ui/label';
import { Spinner } from '../ui/spinner';

const props = defineProps<{
  isLoading: boolean;
  passwordValidation: {
    newPassword: { $model: string; $error: boolean; $errors: { $message: unknown }[] };
    confirmPassword: { $model: string; $error: boolean; $errors: { $message: unknown }[] };
    $anyDirty: boolean;
  };
}>();

const showNewPassword = ref(false);
const showConfirmPassword = ref(false);

watch(
  () => props.passwordValidation.$anyDirty,
  (dirty) => {
    if (!dirty) {
      showNewPassword.value = false;
      showConfirmPassword.value = false;
    }
  },
);

defineEmits<{ submit: [] }>();
</script>

<template>
  <!-- eslint-disable vue/no-mutating-props -- Vuelidate's $model setters update the parent form. -->
  <div>
    <p class="text-sm text-stone-600">Choose a new password for your account.</p>
    <form class="border-stone-200 py-4" novalidate @submit.prevent="$emit('submit')">
      <div class="grid gap-x-6 sm:grid-cols-2">
        <div class="mb-4">
          <Label for="new-password" class="py-2 text-lg text-brand-900">
            New password
            <span class="text-destructive" aria-hidden="true">*</span>
          </Label>
          <InputGroup
            class="has-[[data-slot=input-group-control]:focus-visible]:border-amber-500 has-[[data-slot=input-group-control]:focus-visible]:ring-amber-500/30"
          >
            <InputGroupInput
              id="new-password"
              v-model="passwordValidation.newPassword.$model"
              name="new-password"
              :type="showNewPassword ? 'text' : 'password'"
              autocomplete="new-password"
              placeholder="Enter a new password"
              data-slot="input-group-control"
              :disabled="isLoading"
              :aria-invalid="passwordValidation.newPassword.$error"
            />
            <InputGroupAddon align="inline-end">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                :aria-label="showNewPassword ? 'Hide new password' : 'Show new password'"
                :aria-pressed="showNewPassword"
                :disabled="isLoading"
                class="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 disabled:cursor-not-allowed"
                @click="showNewPassword = !showNewPassword"
              >
                <Eye v-if="!showNewPassword" aria-hidden="true" />
                <EyeOff v-else aria-hidden="true" />
              </Button>
            </InputGroupAddon>
          </InputGroup>
          <PasswordStrengthIndicator :password="passwordValidation.newPassword.$model" />
          <p class="mt-1.5 text-sm font-medium text-destructive" role="alert">
            {{ getFieldErrorMessage(passwordValidation.newPassword) }}
          </p>
        </div>
        <div class="mb-4">
          <Label for="confirm-password" class="py-2 text-lg text-brand-900">
            Confirm new password
            <span class="text-destructive" aria-hidden="true">*</span>
          </Label>
          <InputGroup
            class="has-[[data-slot=input-group-control]:focus-visible]:border-amber-500 has-[[data-slot=input-group-control]:focus-visible]:ring-amber-500/30"
          >
            <InputGroupInput
              id="confirm-password"
              v-model="passwordValidation.confirmPassword.$model"
              name="confirm-password"
              :type="showConfirmPassword ? 'text' : 'password'"
              autocomplete="new-password"
              placeholder="Re-enter your new password"
              data-slot="input-group-control"
              :disabled="isLoading"
              :aria-invalid="passwordValidation.confirmPassword.$error"
            />
            <InputGroupAddon align="inline-end">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                :aria-label="
                  showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                "
                :aria-pressed="showConfirmPassword"
                :disabled="isLoading"
                class="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 disabled:cursor-not-allowed"
                @click="showConfirmPassword = !showConfirmPassword"
              >
                <Eye v-if="!showConfirmPassword" aria-hidden="true" />
                <EyeOff v-else aria-hidden="true" />
              </Button>
            </InputGroupAddon>
          </InputGroup>
          <p class="mt-1.5 text-sm font-medium text-destructive" role="alert">
            {{ getFieldErrorMessage(passwordValidation.confirmPassword) }}
          </p>
        </div>
      </div>
      <Button
        type="submit"
        :disabled="isLoading || !passwordValidation.$anyDirty"
        class="bg-brand-900 py-5 transition-transform active:scale-[0.98] sm:px-8"
      >
        <Spinner v-if="isLoading" class="size-4" />
        Change password
      </Button>
    </form>
  </div>
  <!-- eslint-enable vue/no-mutating-props -->
</template>
