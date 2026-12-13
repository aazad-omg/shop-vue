<script setup lang="ts">
import { computed, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import useVuelidate from '@vuelidate/core';
import { emailRules } from '@/validations/common';
import { Button } from '@/components/ui/button';
import FormErrorMessage from '@/components/FormErrorMessage.vue';
import { InputGroup, InputGroupInput } from '@/components/ui/input-group';
import { Label } from '@/components/ui/label';
import ShopLogo from '@/components/ShopLogo.vue';
import { Spinner } from '@/components/ui/spinner';
import { useAuthStore } from '@/stores';
import { ROUTES } from '@/constants';
import { getFieldErrorMessage } from '@/helpers';

const router = useRouter();
const authStore = useAuthStore();
const { error, isRequestingPasswordReset } = storeToRefs(authStore);
const email = ref('');
const requestSubmitted = ref(false);

const rules = computed(() => ({
  email: emailRules,
}));

const v$ = useVuelidate(rules, { email });

const onSubmit = async () => {
  if (!(await v$.value.$validate())) return;

  // reroute to password reset page if the email link is clicked
  const redirectTo = new URL(
    router.resolve({ name: 'reset-password' }).href,
    window.location.origin,
  ).toString();
  const requestSent = await authStore.requestPasswordReset(email.value, redirectTo);

  if (!requestSent) return;

  requestSubmitted.value = true;
};
</script>

<template>
  <div
    class="mx-auto my-10 flex w-full max-w-lg flex-col gap-5 rounded-2xl border border-amber-900/15 bg-white p-10 shadow-2xl shadow-amber-950/25 md:border"
  >
    <RouterLink :to="{ name: ROUTES.HOME }" class="flex justify-center">
      <ShopLogo />
    </RouterLink>

    <h1 class="text-2xl font-semibold text-brand text-center">Forgot your password?</h1>
    <div v-if="!requestSubmitted" class="text-center">
      <p class="mt-2 text-sm text-gray-600">Enter your account email to reset your password.</p>
    </div>

    <form v-if="!requestSubmitted" novalidate @submit.prevent="onSubmit">
      <div class="mb-4">
        <Label for="email" class="py-2 text-lg text-brand-900">
          Email <span class="text-destructive" aria-hidden="true">*</span>
        </Label>
        <InputGroup
          class="has-[[data-slot=input-group-control]:focus-visible]:border-amber-500 has-[[data-slot=input-group-control]:focus-visible]:ring-amber-500/30"
        >
          <InputGroupInput
            id="email"
            v-model.trim="v$.email.$model"
            name="email"
            type="email"
            autocomplete="email"
            placeholder="Enter your email"
            data-slot="input-group-control"
            :aria-invalid="v$.email.$error"
          />
        </InputGroup>
        <FormErrorMessage>
          {{ getFieldErrorMessage(v$.email) }}
        </FormErrorMessage>
      </div>

      <Button
        type="submit"
        class="w-full bg-brand-900 py-5 transition-transform active:scale-[0.85]"
      >
        <Spinner v-if="isRequestingPasswordReset" class="size-4" />
        {{ isRequestingPasswordReset ? 'Sending…' : 'Send recovery email' }}
      </Button>
      <FormErrorMessage>
        {{ error }}
      </FormErrorMessage>
    </form>

    <div
      v-else
      class="rounded-lg border border-amber-900/15 bg-amber-50 p-4 text-center text-sm text-brand-900"
      role="status"
    >
      If that email is linked to an account, we’ll send a password recovery link.
    </div>

    <RouterLink
      :to="{ name: ROUTES.LOGIN }"
      class="text-center text-sm font-semibold text-brand-500 hover:text-brand hover:underline"
    >
      Back to login
    </RouterLink>
  </div>
</template>
