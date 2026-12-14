<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores';
import { ROUTES } from '@/constants';
import { getFieldErrorMessage } from '@/helpers';
import useVuelidate from '@vuelidate/core';
import { Button } from '@/components/ui/button';
import FormErrorMessage from '@/components/FormErrorMessage.vue';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { Label } from '@/components/ui/label';
import ShopLogo from '@/components/ShopLogo.vue';
import { Spinner } from '@/components/ui/spinner';
import { Eye, EyeOff } from '@lucide/vue';
import { toast } from 'vue-sonner';
import { emailRules } from '@/validations/common';
import { helpers, minLength, required } from '@vuelidate/validators';

const router = useRouter();
const authStore = useAuthStore();
const { isLoading, error } = storeToRefs(authStore);

const email = ref<string>('');
const password = ref<string>('');
const showPassword = ref<boolean>(false);
const rememberMe = ref<boolean>(false);

const rememberedEmailKey = 'shopvue-remembered-email';

onMounted(() => {
  const rememberedEmail = localStorage.getItem(rememberedEmailKey);
  if (!rememberedEmail) return;

  email.value = rememberedEmail;
  rememberMe.value = true;
});

const rules = computed(() => ({
  email: emailRules,
  password: {
    required: helpers.withMessage('Please enter a password.', required),
    minLength: helpers.withMessage('Password must be at least 6 characters.', minLength(6)),
  },
}));

const v$ = useVuelidate(rules, { email, password });

const onSubmit = async () => {
  const isValid = await v$.value.$validate();

  if (!isValid) return;

  const signedIn = await authStore.signIn(email.value, password.value);

  if (!signedIn) {
    toast.error(error.value ?? 'Login failed');
    return;
  }

  const name =
    authStore.user?.full_name?.trim() ||
    authStore.user?.email ||
    authStore.authUser?.email ||
    'there';
  const greeting = authStore.canManageProducts()
    ? `Welcome back, ${name}! Admin access is ready.`
    : `Welcome back, ${name}!`;
  toast.success(greeting);

  if (rememberMe.value) {
    localStorage.setItem(rememberedEmailKey, email.value);
  } else {
    localStorage.removeItem(rememberedEmailKey);
  }

  // redirect after successful login
  const redirect = router.currentRoute.value.query.redirect;
  const isSafeRedirect =
    typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//');

  const destination = isSafeRedirect ? redirect : authStore.canManageProducts() ? '/admin' : '/';

  await router.replace(destination);
};
</script>

<template>
  <div
    class="mx-auto my-10 flex w-full max-w-lg flex-col gap-5 rounded-2xl md:border border-amber-900/15 bg-white p-10 md:shadow-2xl shadow-amber-950/25"
  >
    <RouterLink :to="{ name: ROUTES.HOME }" class="flex justify-center">
      <ShopLogo />
    </RouterLink>

    <div><p class="text-center text-2xl text-brand font-semibold">Login</p></div>
    <form novalidate @submit.prevent="onSubmit">
      <div class="mb-4">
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

      <div class="mb-4">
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
        <FormErrorMessage>
          {{ getFieldErrorMessage(v$.password) }}
        </FormErrorMessage>
      </div>

      <div class="mb-4 flex items-center justify-between">
        <!-- <div class="flex gap-2">
          <input
            id="remember-me"
            v-model="rememberMe"
            name="remember-me"
            type="checkbox"
            class="size-5 accent-brand-700"
          />
          <Label for="remember-me" class="text-brand-900">Remember me</Label>
        </div> -->

        <div class="">
          <RouterLink
            :to="{ name: ROUTES.FORGOT_PASSWORD }"
            class="text-sm font-semibold text-brand-500 hover:text-brand hover:underline"
          >
            Forgot password?
          </RouterLink>
        </div>
      </div>

      <div class="mt-2 flex justify-center pt-2">
        <Button
          type="submit"
          :disabled="isLoading"
          class="w-full py-5 transition-transform active:scale-[0.85] bg-brand-900"
        >
          <Spinner v-if="isLoading" class="size-4" />
          {{ isLoading ? 'Logging in…' : 'Login' }}
        </Button>
      </div>
      <div class="my-4 text-center text-sm text-gray-400">--------------or---------------</div>
      <div class="flex justify-center gap-1 text-base Zoom">
        Dont have an account?
        <span
          ><RouterLink :to="{ name: ROUTES.REGISTER }"
            ><p class="text-brand-500 hover:text-brand font-bold hover:underline">
              Register
            </p></RouterLink
          ></span
        >
      </div>
    </form>
  </div>
</template>
