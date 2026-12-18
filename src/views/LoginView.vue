<script setup lang="ts">
import ShopLogo from '@/components/ShopLogo.vue';
import { Button } from '@/components/ui/button';
import { InputGroupAddon } from '@/components/ui/input-group';
import { Spinner } from '@/components/ui/spinner';
import ValidatedInput from '@/components/ValidatedInput.vue';
import { ROUTES } from '@/constants';
import { useAuthStore } from '@/stores';
import { emailRules } from '@/validations/common';
import { Eye, EyeOff } from '@lucide/vue';
import useVuelidate from '@vuelidate/core';
import { helpers, minLength, required } from '@vuelidate/validators';
import { storeToRefs } from 'pinia';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { toast } from 'vue-sonner';

const router = useRouter();
const authStore = useAuthStore();
const { isLoading, error } = storeToRefs(authStore);

const loginForm = reactive({
  email: '',
  password: '',
});

const showPassword = ref<boolean>(false);
const rememberMe = ref<boolean>(false);

const rememberedEmailKey = 'shopvue-remembered-email';

onMounted(() => {
  const rememberedEmail = localStorage.getItem(rememberedEmailKey);
  if (!rememberedEmail) return;

  loginForm.email = rememberedEmail;
  rememberMe.value = true;
});

const rules = computed(() => ({
  email: emailRules,
  password: {
    required: helpers.withMessage('Please enter a password.', required),
    minLength: helpers.withMessage('Password must be at least 6 characters.', minLength(6)),
  },
}));

const v$ = useVuelidate(rules, loginForm);

const onSubmit = async () => {
  const isValid = await v$.value.$validate();

  if (!isValid) return;

  const signedIn = await authStore.signIn(loginForm.email, loginForm.password);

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
    localStorage.setItem(rememberedEmailKey, loginForm.email);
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
        class="mb-4"
      />

      <ValidatedInput
        id="password"
        v-model="v$.password.$model"
        label="Password"
        :type="showPassword ? 'text' : 'password'"
        placeholder="Enter your password"
        autocomplete="current-password"
        required
        :validation="v$.password"
        class="mb-4"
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
      </ValidatedInput>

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
