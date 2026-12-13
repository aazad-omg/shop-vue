<script setup lang="ts">
import useVuelidate from '@vuelidate/core';
import { computed, reactive, ref, toRef } from 'vue';
import { useRouter } from 'vue-router';
import { nameRules, emailRules, passwordRules, confirmPasswordRules } from '@/validations/common';
import { Button } from '@/components/ui/button';
import FormErrorMessage from '@/components/FormErrorMessage.vue';
import PasswordStrengthIndicator from '@/components/PasswordStrengthIndicator.vue';
import ShopLogo from '@/components/ShopLogo.vue';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Eye, EyeOff } from '@lucide/vue';
import { toast } from 'vue-sonner';
import { useAuthStore } from '@/stores';
import { ROUTES } from '@/constants';
import { getFieldErrorMessage } from '@/helpers';
import { storeToRefs } from 'pinia';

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
  await router.push('/login');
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
      <div class="">
        <Label for="name" class="py-2 text-lg text-brand-900">
          Name <span class="text-destructive" aria-hidden="true">*</span>
        </Label>

        <InputGroup
          class="has-[[data-slot=input-group-control]:focus-visible]:border-amber-500 has-[[data-slot=input-group-control]:focus-visible]:ring-amber-500/30"
        >
          <InputGroupInput
            id="name"
            name="name"
            v-model.trim="v$.name.$model"
            type="name"
            placeholder="Enter your name"
            data-slot="input-group-control"
            :aria-invalid="v$.name.$error"
          />
        </InputGroup>
        <FormErrorMessage>
          {{ getFieldErrorMessage(v$.name) }}
        </FormErrorMessage>
      </div>

      <div class="">
        <Label for="email" class="py-2 text-lg text-brand-900">
          Email <span class="text-destructive" aria-hidden="true">*</span>
        </Label>

        <InputGroup
          class="has-[[data-slot=input-group-control]:focus-visible]:border-amber-500 has-[[data-slot=input-group-control]:focus-visible]:ring-amber-500/30"
        >
          <InputGroupInput
            id="email"
            name="email"
            v-model.trim="v$.email.$model"
            type="email"
            placeholder="Enter your email"
            data-slot="input-group-control"
            :aria-invalid="v$.email.$error"
          />
        </InputGroup>
        <FormErrorMessage>
          {{ getFieldErrorMessage(v$.email) }}
        </FormErrorMessage>
      </div>

      <div class="">
        <Label for="password" class="py-2 text-lg text-brand-900">
          Password <span class="text-destructive" aria-hidden="true">*</span>
        </Label>

        <InputGroup
          class="has-[[data-slot=input-group-control]:focus-visible]:border-amber-500 has-[[data-slot=input-group-control]:focus-visible]:ring-amber-500/30"
        >
          <InputGroupInput
            id="password"
            name="password"
            v-model="v$.password.$model"
            :type="showPassword ? 'text' : 'password'"
            placeholder="Enter your password"
            data-slot="input-group-control"
            :aria-invalid="v$.password.$error"
          />
          <InputGroupAddon align="inline-end">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              :aria-pressed="showPassword"
              @click="showPassword = !showPassword"
            >
              <Eye v-if="!showPassword" />
              <EyeOff v-else />
            </Button>
          </InputGroupAddon>
        </InputGroup>
        <PasswordStrengthIndicator :password="registrationForm.password" />
        <FormErrorMessage>
          {{ getFieldErrorMessage(v$.password) }}
        </FormErrorMessage>
      </div>

      <div class="">
        <Label for="confirmPassword" class="py-2 text-lg text-brand-900">
          Confirm Password <span class="text-destructive" aria-hidden="true">*</span>
        </Label>

        <InputGroup
          class="has-[[data-slot=input-group-control]:focus-visible]:border-amber-500 has-[[data-slot=input-group-control]:focus-visible]:ring-amber-500/30"
        >
          <InputGroupInput
            id="confirmPassword"
            name="confirmPassword"
            v-model="v$.confirmPassword.$model"
            :type="showConfirmPassword ? 'text' : 'password'"
            placeholder="Confirm your password"
            data-slot="input-group-control"
            :aria-invalid="v$.confirmPassword.$error"
          />
          <InputGroupAddon align="inline-end">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              :aria-label="showConfirmPassword ? 'Hide password' : 'Show password'"
              :aria-pressed="showConfirmPassword"
              @click="showConfirmPassword = !showConfirmPassword"
            >
              <Eye v-if="!showConfirmPassword" />
              <EyeOff v-else />
            </Button>
          </InputGroupAddon>
        </InputGroup>
        <FormErrorMessage>
          {{ getFieldErrorMessage(v$.confirmPassword) }}
        </FormErrorMessage>
      </div>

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
