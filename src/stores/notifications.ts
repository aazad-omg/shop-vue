import { useStorage } from '@vueuse/core';
import { defineStore } from 'pinia';
import { computed, watch } from 'vue';
import { toast } from 'vue-sonner';
import { useAuthStore } from './auth';

interface Notification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  sample: boolean;
  linkToShop?: boolean;
}

export const useNotificationStore = defineStore('notifications', () => {
  const auth = useAuthStore();
  const notificationsByUser = useStorage<Record<string, Notification[]>>(
    'shopvue-notifications',
    {},
    undefined,
    {
      onError: (error) => {
        console.error('Failed to access notification storage:', error);
        toast.error('Notifications could not be saved in this browser.');
      },
    },
  );
  const userId = computed(() => (auth.isAuth ? auth.authUser?.id : undefined));

  watch(
    userId,
    (id) => {
      if (!id) return;

      const createdAt = new Date().toISOString();
      notificationsByUser.value[id] = [
        {
          id: 'welcome',
          title: 'Welcome to Shop Vue',
          message: 'Explore our products and find something you love.',
          createdAt,
          read: false,
          sample: true,
        },
        {
          id: 'discover',
          title: 'Discover products',
          message: 'Browse the shop to see what catches your eye.',
          createdAt,
          read: false,
          sample: true,
          linkToShop: true,
        },
      ];
    },
    { immediate: true, flush: 'sync' },
  );

  const notifications = computed(() =>
    userId.value ? (notificationsByUser.value[userId.value] ?? []) : [],
  );
  const unreadCount = computed(() => notifications.value.filter((item) => !item.read).length);

  const markRead = (id: string) => {
    const notification = notifications.value.find((item) => item.id === id);
    if (notification) notification.read = true;
  };

  const markAllRead = () => {
    notifications.value.forEach((notification) => {
      notification.read = true;
    });
  };

  const dismiss = (id: string) => {
    if (userId.value) {
      notificationsByUser.value[userId.value] = notifications.value.filter(
        (notification) => notification.id !== id,
      );
    }
  };

  const addDemoOrder = () => {
    if (!userId.value) {
      console.error('Cannot add a demo order notification without a signed-in user.');
      return;
    }

    let orderNumber = 1;
    while (notifications.value.some((item) => item.id === `order-${orderNumber}`)) {
      orderNumber++;
    }

    notifications.value.unshift({
      id: `order-${orderNumber}`,
      title: 'Demo order placed',
      message: 'Your demo order has been placed. No real order was submitted.',
      createdAt: new Date().toISOString(),
      read: false,
      sample: false,
    });
  };

  return { notifications, unreadCount, markRead, markAllRead, dismiss, addDemoOrder };
});
