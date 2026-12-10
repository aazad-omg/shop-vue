<script setup lang="ts">
import type { User } from '@supabase/supabase-js';
import { computed } from 'vue';

const props = defineProps<{
  user: Pick<User, 'created_at' | 'email_confirmed_at'> | null;
}>();

const memberSince = computed(() => {
  const createdAt = props.user?.created_at;
  if (!createdAt) return 'Not available';

  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return 'Not available';

  return new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(date);
});
</script>

<template>
  <dl class="grid px-4 gap-x-8 sm:grid-cols-2">
    <div class="border-b border-stone-200 py-4">
      <dt class="text-sm font-medium text-stone-500">Member since</dt>
      <dd class="mt-1 font-semibold text-stone-900">{{ memberSince }}</dd>
    </div>
    <div class="border-b border-stone-200 py-4">
      <dt class="text-sm font-medium text-stone-500">Email status</dt>
      <dd class="mt-1 font-semibold text-stone-900">
        {{ user?.email_confirmed_at ? 'Verified' : 'Not verified' }}
      </dd>
    </div>
  </dl>
</template>
