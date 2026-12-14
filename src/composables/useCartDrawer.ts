import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

export function useCartDrawer() {
  const route = useRoute();
  const router = useRouter();

  return computed({
    get: () => route.query.drawer === 'cart',
    set: async (open: boolean) => {
      if (open === (route.query.drawer === 'cart')) return;

      const query = { ...route.query, drawer: open ? 'cart' : undefined };
      const location = { query, hash: route.hash };
      try {
        await (open ? router.push(location) : router.replace(location));
      } catch (error) {
        console.error('Failed to update the cart drawer URL:', error);
      }
    },
  });
}
