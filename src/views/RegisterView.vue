<script setup lang="ts">
import PasswordStrengthIndicator from '@/components/PasswordStrengthIndicator.vue';
import ShopLogo from '@/components/ShopLogo.vue';
import { Button } from '@/components/ui/button';
import { InputGroupAddon } from '@/components/ui/input-group';
import { Spinner } from '@/components/ui/spinner';
import ValidatedInput from '@/components/ValidatedInput.vue';
import { ROUTES } from '@/constants';
import { useAuthStore } from '@/stores';
import { confirmPasswordRules, emailRules, nameRules, passwordRules } from '@/validations/common';
import { Eye, EyeOff } from '@lucide/vue';
import useVuelidate from '@vuelidate/core';
import { storeToRefs } from 'pinia';
import { computed, reactive, ref, toRef } from 'vue';
import { useRouter } from 'vue-router';
import { toast } from 'vue-sonner';

const router = useRouter();
const authStore = useAuthStore();
const { isLoading, error } = storeToRefs(authStore);

const registrationForm = reactive({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
});

const showPassword = ref<boolean>(false);
const showConfirmPassword = ref<boolean>(false);

const rules = computed(() => ({
  name: nameRules,
  email: emailRules,
  password: passwordRules,
  confirmPassword: confirmPasswordRules(toRef(registrationForm, 'password')),
}));
const v$ = useVuelidate(rules, registrationForm);

const onSubmit = async () => {
  const isValid = await v$.value.$validate();
  if (!isValid) return;

  const signedUp = await authStore.signUp(
    registrationForm.email,
    registrationForm.password,
    registrationForm.name,
  );

  if (!signedUp) {
    toast.error(error.value ?? 'Registration failed');
    return;
  }

  toast.success('Successfully registered');
  await router.push(ROUTES.LOGIN);
};
</script>

<template>
  <div
    class="mx-auto my-10 flex w-full max-w-lg flex-col gap-5 rounded-2xl md:border border-amber-900/15 bg-white p-10 md:shadow-2xl shadow-amber-950/25"
  >
    <RouterLink :to="{ name: ROUTES.HOME }" class="flex justify-center">
      <ShopLogo />
    </RouterLink>
    <div><p class="text-center text-2xl font-semibold text-brand">Create your account</p></div>

    <form novalidate @submit.prevent="onSubmit">
      <ValidatedInput
        id="name"
        v-model="v$.name.$model"
        label="Name"
        type="text"
        placeholder="Enter your name"
        autocomplete="name"
        required
        trim
        :validation="v$.name"
      />

      <ValidatedInput
        id="email"
        v-model="v$.email.$model"
        label="Email"
        type="email"
        placeholder="Enter your email"
        autocomplete="email"
        required
        trim
        :validation="v$.email"
      />

      <ValidatedInput
        id="password"
        v-model="v$.password.$model"
        label="Password"
        :type="showPassword ? 'text' : 'password'"
        placeholder="Enter your password"
        autocomplete="new-password"
        required
        :validation="v$.password"
      >
        <template #suffix>
          <InputGroupAddon align="inline-end">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              :aria-pressed="showPassword"
              @click="showPassword = !showPassword"
            >
              <Eye v-if="!showPassword" class="size-5" />
              <EyeOff v-else class="size-5" />
            </Button>
          </InputGroupAddon>
        </template>
        <template #below>
          <PasswordStrengthIndicator :password="registrationForm.password" />
        </template>
      </ValidatedInput>

      <ValidatedInput
        id="confirmPassword"
        v-model="v$.confirmPassword.$model"
        label="Confirm Password"
        :type="showConfirmPassword ? 'text' : 'password'"
        placeholder="Confirm your password"
        autocomplete="new-password"
        required
        :validation="v$.confirmPassword"
      >
        <template #suffix>
          <InputGroupAddon align="inline-end">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              :aria-label="showConfirmPassword ? 'Hide password' : 'Show password'"
              :aria-pressed="showConfirmPassword"
              @click="showConfirmPassword = !showConfirmPassword"
            >
              <Eye v-if="!showConfirmPassword" class="size-5" />
              <EyeOff v-else class="size-5" />
            </Button>
          </InputGroupAddon>
        </template>
      </ValidatedInput>

      <div class="mt-2 flex justify-center py-2 bg">
        <Button
          type="submit"
          :disabled="isLoading"
          class="w-full py-5 transition-transform active:scale-[0.85] bg-brand-900"
        >
          <Spinner v-if="isLoading" class="size-4" />
          {{ isLoading ? 'Registering…' : 'Register' }}
        </Button>
      </div>

      <div class="flex justify-center items-center mt-4 text-center text-base text-brand-700">
        Already have an account?
        <span class="ml-1">
          <RouterLink :to="{ name: ROUTES.LOGIN }">
            <p class="text-brand-500 hover:text-brand hover:underline font-bold">Login</p>
          </RouterLink></span
        >
      </div>
    </form>
  </div>
</template>
