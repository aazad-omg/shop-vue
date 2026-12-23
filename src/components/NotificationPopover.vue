<script setup lang="ts">
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ROUTES } from '@/constants';
import { useAuthStore, useNotificationStore } from '@/stores';
import { Bell, XIcon } from '@lucide/vue';
import { ref, watch } from 'vue';
import { RouterLink } from 'vue-router';

const isOpen = ref(false);
const auth = useAuthStore();
const notifications = useNotificationStore();
const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

watch(
  () => auth.authUser?.id,
  () => {
    isOpen.value = false;
  },
);

const openShop = (id: string) => {
  notifications.markRead(id);
  isOpen.value = false;
};
</script>

<template>
  <Popover v-model:open="isOpen">
    <PopoverTrigger as-child>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        class="relative"
        :aria-label="`Open notifications, ${notifications.unreadCount} unread`"
      >
        <Bell class="size-7 text-brand dark:text-stone-100" :stroke-width="2.5" />
        <Badge
          v-if="notifications.unreadCount > 0"
          as="span"
          class="absolute right-0 top-0 h-4 min-w-4 border-0 bg-red-500 px-1 py-0 font-normal text-white"
          aria-hidden="true"
        >
          {{ notifications.unreadCount > 99 ? '99+' : notifications.unreadCount }}
        </Badge>
      </Button>
    </PopoverTrigger>

    <PopoverContent
      align="end"
      :side-offset="8"
      :collision-padding="12"
      class="flex max-h-96 w-96 flex-col overflow-hidden rounded-xl border-stone-200 bg-white p-0 text-stone-800 shadow-lg"
    >
      <header class="flex shrink-0 justify-between border-b border-stone-200 p-4">
        <div>
          <h2 class="text-xl font-bold text-stone-900">Notifications</h2>
          <div class="mt-0.5 flex items-center gap-2">
            <p class="text-sm text-stone-500">{{ notifications.unreadCount }} unread</p>
            <Button
              type="button"
              variant="link"
              size="xs"
              class="text-brand"
              :disabled="notifications.unreadCount === 0"
              @click="notifications.markAllRead()"
            >
              <p class="text-sm">Mark all as read</p>
            </Button>
          </div>
        </div>

        <PopoverClose as-child>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close notifications"
            class="size-9 rounded-md text-stone-600 hover:bg-stone-100"
          >
            <XIcon class="size-5" />
          </Button>
        </PopoverClose>
      </header>

      <div
        v-if="notifications.notifications.length === 0"
        class="flex min-h-40 flex-col items-center justify-center p-6 text-center"
      >
        <Bell class="size-8 text-stone-400" aria-hidden="true" />
        <p class="mt-4 text-lg font-semibold text-stone-900">No notifications</p>
        <p class="mt-1 text-sm text-stone-500">You're all caught up.</p>
      </div>

      <ul v-else class="min-h-0 flex-1 divide-y divide-stone-200 overflow-y-auto">
        <li
          v-for="notification in notifications.notifications"
          :key="notification.id"
          class="flex gap-0 p-4"
          :class="{ 'bg-amber-200/20': !notification.read }"
        >
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <span
                v-if="!notification.read"
                class="size-2 shrink-0 rounded-full bg-brand"
                aria-label="Unread"
              />
              <h3 class="font-semibold text-stone-900">{{ notification.title }}</h3>
            </div>
            <p class="mt-1 text-sm text-stone-600">{{ notification.message }}</p>
            <p class="mt-2 text-xs text-stone-500">
              <span v-if="notification.sample">Sample &middot; </span>
              <time :datetime="notification.createdAt">{{
                dateFormatter.format(new Date(notification.createdAt))
              }}</time>
            </p>
            <div class="mt-2 flex flex-wrap items-center gap-3 text-sm">
              <RouterLink
                v-if="notification.linkToShop"
                :to="{ name: ROUTES.HOME }"
                class="font-semibold text-brand underline underline-offset-2"
                @click="openShop(notification.id)"
              >
                Explore products
              </RouterLink>
              <Button
                v-if="!notification.read"
                type="button"
                variant="link"
                size="xs"
                class="h-auto px-0 py-0 text-sm font-medium text-stone-600 underline underline-offset-2 hover:text-brand"
                @click="notifications.markRead(notification.id)"
              >
                Mark as read
              </Button>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            :aria-label="`Dismiss ${notification.title}`"
            class="size-8 shrink-0 text-stone-500"
            @click="notifications.dismiss(notification.id)"
          >
            <XIcon class="size-4" />
          </Button>
        </li>
      </ul>
    </PopoverContent>
  </Popover>
</template>
