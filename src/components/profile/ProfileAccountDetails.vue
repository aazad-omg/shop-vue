<script setup lang="ts">
defineProps<{
  details: {
    memberSince: string;
    emailVerified: boolean;
  };
}>();
</script>

<template>
  <dl class="grid px-4 gap-x-8 sm:grid-cols-2">
    <div class="border-b border-stone-200 py-4">
      <dt class="text-sm font-medium text-stone-500">Member since</dt>
      <dd class="mt-1 font-semibold text-stone-900">{{ details.memberSince }}</dd>
    </div>
    <div class="border-b border-stone-200 py-4">
      <dt class="text-sm font-medium text-stone-500">Email status</dt>
      <dd class="mt-1 font-semibold text-stone-900">
        {{ details.emailVerified ? 'Verified' : 'Not verified' }}
      </dd>
    </div>
  </dl>
</template>
