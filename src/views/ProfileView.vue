<script setup lang="ts">
import ConfirmationDialog from '@/components/ConfirmationDialog.vue';
import ImageUploadInput from '@/components/ImageUploadInput.vue';
import {
  ProfileAccountDetails,
  ProfileEditForm,
  ProfilePasswordChange,
} from '@/components/profile';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { getInitials, getValidPhoneNumber } from '@/helpers';
import { useAuthStore, useCartStore, useUiStore } from '@/stores';
import {
  confirmPasswordRules,
  emailRules,
  nameRules,
  passwordRules as sharedPasswordRules,
} from '@/validations/common';
import { ChevronDown } from '@lucide/vue';
import useVuelidate from '@vuelidate/core';
import { helpers } from '@vuelidate/validators';
import { parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js';
import { storeToRefs } from 'pinia';
import { computed, onMounted, onUnmounted, reactive, ref, toRef, watch } from 'vue';
import { useRouter } from 'vue-router';
import { toast } from 'vue-sonner';

const router = useRouter();
const authStore = useAuthStore();
const cartStore = useCartStore();
const uiStore = useUiStore();
const { user, authUser, avatarUrl, isLoading, error } = storeToRefs(authStore);

const showDeactivateDialog = ref(false);
const showSaveProfileDialog = ref(false);
const showChangePasswordDialog = ref(false);
const passwordDraft = reactive({ newPassword: '', confirmPassword: '' });
const newPassword = toRef(passwordDraft, 'newPassword');
const profileDraft = ref({ name: '', email: '', phone: '' });
const phoneCountry = ref<CountryCode>('NP');

watch(
  [() => user.value?.full_name, () => user.value?.email, () => user.value?.phone_number],
  ([name, email, phone]) => {
    if (!user.value) {
      profileDraft.value = { name: '', email: '', phone: '' };
      phoneCountry.value = 'NP';
      return;
    }

    phoneCountry.value = phone?.startsWith('+')
      ? (parsePhoneNumberFromString(phone, { extract: false })?.country ?? 'NP')
      : 'NP';
    profileDraft.value = {
      name: name ?? '',
      email: email ?? '',
      phone: phone ?? '',
    };
  },
  { immediate: true },
);

watch(
  isLoading,
  (loading) => {
    if (loading) {
      uiStore.startSpinner();
    } else {
      uiStore.stopSpinner();
    }
  },
  { immediate: true },
);
onUnmounted(() => uiStore.stopSpinner());

const uploadAvatar = async (file: File) => {
  uiStore.startSpinner();
  try {
    const uploaded = await authStore.uploadProfileAvatar(file);
    if (!uploaded) throw new Error(error.value ?? 'Profile picture upload failed');
  } finally {
    uiStore.stopSpinner();
  }
};

const onAvatarUploadSuccess = () => toast.success('Profile picture updated.');
const onAvatarUploadError = (message: string) => toast.error(message);

const loadProfile = async () => {
  const loaded = await authStore.fetchProfile();

  if (!loaded) {
    toast.error(error.value ?? 'Profile load failed');
    return;
  }
};

onMounted(() => {
  loadProfile();
});

const profileRules = computed(() => ({
  name: nameRules,
  email: emailRules,
  phone: {
    validPhone: helpers.withMessage(
      'Please enter a valid phone number for the selected country, without an extension.',
      (value: string) => !value.trim() || Boolean(getValidPhoneNumber(value, phoneCountry.value)),
    ),
  },
}));
const profileV$ = useVuelidate(profileRules, profileDraft, { $scope: 'PROFILE_VALIDATION' });

const requestSaveProfile = async () => {
  if (!(await profileV$.value.$validate())) return;
  showSaveProfileDialog.value = true;
};

const onSaveProfile = async () => {
  showSaveProfileDialog.value = false;
  if (!(await profileV$.value.$validate())) return;
  const name = profileDraft.value.name.trim();
  const email = profileDraft.value.email.trim();
  const phoneInput = profileDraft.value.phone.trim();
  const parsedPhone = phoneInput ? getValidPhoneNumber(phoneInput, phoneCountry.value) : undefined;
  if (phoneInput && !parsedPhone) {
    toast.error('Please enter a valid phone number.');
    return;
  }
  const phone = parsedPhone?.number ?? '';
  const updated = await authStore.updateProfile(name, email, phone);

  if (!updated) {
    toast.error(error.value ?? 'Profile update failed');
    return;
  }

  profileDraft.value = { name, email, phone };
  profileV$.value.$reset();
  toast.success('Profile updated successfully.');
};

const passwordRules = computed(() => ({
  newPassword: sharedPasswordRules,
  confirmPassword: confirmPasswordRules(newPassword),
}));

const passwordV$ = useVuelidate(passwordRules, passwordDraft, { $scope: 'PASSWORD_VALIDATION' });

const requestChangePassword = async () => {
  const isValid = await passwordV$.value.$validate();
  if (!isValid) return;

  showChangePasswordDialog.value = true;
};

const onChangePassword = async () => {
  showChangePasswordDialog.value = false;
  const changed = await authStore.changePassword(newPassword.value);

  if (!changed) {
    toast.error(error.value ?? 'Password update failed');
    return;
  }

  newPassword.value = '';
  passwordDraft.confirmPassword = '';
  passwordV$.value.$reset();
  toast.success('Password changed successfully.');
};

const onDeactivateAccount = async () => {
  showDeactivateDialog.value = false;
  const deactivated = await authStore.deactivateAccount();
  if (!deactivated) {
    toast.error(error.value ?? 'Account deactivation failed');
    return;
  }

  cartStore.clearCart();
  toast.success('Account deactivated. Sign in again to reactivate it.');
  await router.replace('/');
};

const displayName = computed(() => user.value?.full_name?.trim() || 'ShopVue customer');
const initials = computed(() => getInitials(displayName.value));
</script>

<template>
  <main class="min-h-screen bg-amber-50 px-4 py-8 sm:px-8 sm:py-12 flex justify-center">
    <Card class="w-full max-w-4xl border-stone-200/80 px-5 shadow-sm sm:px-8 gap-0">
      <CardHeader class="items-center">
        <header class="border-b border-stone-200 pb-2">
          <h1 class="mt-2 text-3xl text-brand sm:text-4xl">Profile</h1>
          <CardDescription class="mt-2 text-base text-stone-600"
            >View and update your account details.</CardDescription
          >
        </header>
      </CardHeader>

      <CardContent class="items-center">
        <section aria-label="Profile details">
          <div class="flex gap-4 border-b border-stone-200 py-3">
            <ImageUploadInput
              :src="avatarUrl"
              :fallback="initials"
              :upload="uploadAvatar"
              @upload-success="onAvatarUploadSuccess"
              @upload-error="onAvatarUploadError"
            />
            <div class="min-w-0">
              <div class="flex gap-2">
                <h2 class="wrap-break-word text-xl font-bold text-stone-900 sm:text-2xl">
                  {{ displayName }}
                </h2>
                <Badge variant="secondary" class="bg-brand-900 text-white dark:bg-blue-600">
                  Admin
                </Badge>
              </div>
              <p class="mt-1 break-all text-sm text-stone-600">
                {{ user?.email || 'No email address available' }}
              </p>
            </div>
          </div>

          <Accordion type="single" collapsible default-value="item-1">
            <AccordionItem value="item-1">
              <AccordionTrigger
                class="px-4 mb-2 hover:cursor-pointer hover:bg-brand-100 hover:no-underline border"
              >
                <span>
                  <h2 class="text-xl font-bold text-stone-900">Profile details</h2>
                </span>
                <template #icon>
                  <ChevronDown :size="25" color="#2a3a5e" :stroke-width="3" />
                </template>
              </AccordionTrigger>
              <AccordionContent class="px-4">
                <ProfileEditForm
                  :profile-validation="profileV$"
                  :is-loading="isLoading"
                  v-model:phone-country="phoneCountry"
                  @submit="requestSaveProfile"
                />
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <Accordion type="single" collapsible>
            <AccordionItem value="item-2">
              <AccordionTrigger
                class="px-4 mb-4 hover:cursor-pointer hover:bg-brand-100 hover:no-underline border"
              >
                <span>
                  <h2 class="text-xl font-bold text-stone-900">Account security</h2>
                </span>
                <template #icon>
                  <ChevronDown :size="25" color="#2a3a5e" :stroke-width="3" />
                </template>
              </AccordionTrigger>
              <AccordionContent class="px-4">
                <ProfilePasswordChange
                  :password-validation="passwordV$"
                  :is-loading="isLoading"
                  @submit="requestChangePassword"
                />

                <section class="py-2" aria-labelledby="deactivate-heading">
                  <h2 id="deactivate-heading" class="text-xl font-bold text-stone-900">
                    Deactivate account
                  </h2>
                  <p class="mt-2 text-sm text-stone-600">
                    You will be signed out. Sign in again to reactivate your account.
                  </p>
                  <Button
                    type="button"
                    variant="destructive"
                    class="mt-4"
                    @click="showDeactivateDialog = true"
                  >
                    Deactivate account
                  </Button>
                </section>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <ProfileAccountDetails :user="authUser" />

          <ConfirmationDialog
            v-model:open="showSaveProfileDialog"
            :loading="isLoading"
            :config="{
              title: 'Save profile changes?',
              description: 'Are you sure you want to save your profile changes?',
              confirmLabel: 'Save',
            }"
            @confirm="onSaveProfile"
          />

          <ConfirmationDialog
            v-model:open="showChangePasswordDialog"
            :loading="isLoading"
            :config="{
              title: 'Change your password?',
              description: 'Are you sure you want to change your password?',
              confirmLabel: 'Change password',
            }"
            @confirm="onChangePassword"
          />

          <ConfirmationDialog
            v-model:open="showDeactivateDialog"
            :loading="isLoading"
            :config="{
              title: 'Deactivate your account?',
              description:
                'You will be signed out. You can reactivate your account by signing in again.',
              confirmLabel: 'Deactivate account',
            }"
            @confirm="onDeactivateAccount"
          />
        </section>
      </CardContent>
    </Card>
  </main>
</template>
