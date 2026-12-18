<script setup lang="ts">
import { Eye, EyeOff } from '@lucide/vue';
import { ref, watch } from 'vue';
import PasswordStrengthIndicator from '../PasswordStrengthIndicator.vue';
import { Button } from '../ui/button';
import { InputGroupAddon } from '../ui/input-group';
import { Spinner } from '../ui/spinner';
import ValidatedInput from '../ValidatedInput.vue';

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
        <ValidatedInput
          id="new-password"
          v-model="passwordValidation.newPassword.$model"
          label="New password"
          :type="showNewPassword ? 'text' : 'password'"
          autocomplete="new-password"
          placeholder="Enter a new password"
          required
          :disabled="isLoading"
          :validation="passwordValidation.newPassword"
          class="mb-4"
        >
          <template #suffix>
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
                <Eye v-if="!showNewPassword" aria-hidden="true" class="size-5" />
                <EyeOff v-else aria-hidden="true" class="size-5" />
              </Button>
            </InputGroupAddon>
          </template>
          <template #below>
            <PasswordStrengthIndicator :password="passwordValidation.newPassword.$model" />
          </template>
        </ValidatedInput>
        <ValidatedInput
          id="confirm-password"
          v-model="passwordValidation.confirmPassword.$model"
          label="Confirm new password"
          :type="showConfirmPassword ? 'text' : 'password'"
          autocomplete="new-password"
          placeholder="Re-enter your new password"
          required
          :disabled="isLoading"
          :validation="passwordValidation.confirmPassword"
          class="mb-4"
        >
          <template #suffix>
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
                <Eye v-if="!showConfirmPassword" aria-hidden="true" class="size-5" />
                <EyeOff v-else aria-hidden="true" class="size-5" />
              </Button>
            </InputGroupAddon>
          </template>
        </ValidatedInput>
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
