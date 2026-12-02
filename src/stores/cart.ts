// For the cart store structure we discussed, the main pieces would be:

import type { Product } from '@/types';
import { useStorage } from '@vueuse/core';
import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { toast } from 'vue-sonner';

type CartItem = {
  product: Product;
  quantity: number;
};

// The store would make these available to any component that calls useCartStore().
export const useCartStore = defineStore('cart', () => {
  // items: the cart’s state, containing each product and its quantity.
  // add items in cart to localStorage to persist across browser refresh
  const items = useStorage<CartItem[]>('cart-items', []);
  const isDrawerOpen = ref(false);
  // selectedIds: product ids the user has ticked in the cart drawer.
  const selectedIds = useStorage<number[]>('cart-selected-ids', []);

  // itemCount: a getter that totals the quantities across all cart lines,
  //            for a navbar badge.
  // const itemCount = computed(() => items.value.reduce((total, item) => total + item.quantity, 0))

  // Use only the number of different items
  const itemCount = computed(() => items.value.length);

  // subtotal: a getter that adds up each product’s price multiplied by its
  //           quantity.
  const subTotal = computed(() =>
    items.value.reduce((total, item) => total + item.product.price * item.quantity, 0),
  );

  const selectedItems = computed(() =>
    items.value.filter((item) => selectedIds.value.includes(item.product.id)),
  );

  const selectedSubTotal = computed(() =>
    selectedItems.value.reduce((total, item) => total + item.product.price * item.quantity, 0),
  );

  const hasSelection = computed(() => selectedItems.value.length > 0);

  const allSelected = computed(
    () => items.value.length > 0 && selectedItems.value.length === items.value.length,
  );

  const isSelected = (productId: number) => selectedIds.value.includes(productId);

  const toggleSelected = (productId: number) => {
    if (isSelected(productId)) {
      selectedIds.value = selectedIds.value.filter((id) => id !== productId);
    } else {
      selectedIds.value.push(productId);
    }
  };

  const toggleSelectAll = () => {
    selectedIds.value = allSelected.value ? [] : items.value.map((item) => item.product.id);
  };

  // addToCart: an action that adds a product, or increases its quantity
  //            if it’s already in the cart.

  const addToCart = (product: Product, quantity = 1) => {
    if (quantity <= 0) return;

    const existingItem = items.value.find((item) => item.product.id === product.id);

    if (existingItem) {
      existingItem.quantity += quantity;
      toast.success('Quantity increased', {
        description: `${product.name} is added to cart`,
      });
      return;
    }

    items.value.push({ product, quantity });
    selectedIds.value.push(product.id);

    toast.success('Added to cart', {
      description: product.name,
    });
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      toast.success('Item removed from cart');
      return;
    }

    const item = items.value.find((cartItem) => cartItem.product.id === productId);
    if (!item) return;

    const previousQuantity = item.quantity;
    item.quantity = quantity;

    const toastMessage =
      quantity > previousQuantity
        ? `Quantity increased to ${quantity}`
        : quantity < previousQuantity
          ? `Quantity decreased to ${quantity}`
          : 'Quantity updated';

    toast.success(toastMessage, {
      description: item.product.name,
    });
  };

  const removeFromCart = (productId: number) => {
    items.value = items.value.filter((item) => item.product.id !== productId);
    selectedIds.value = selectedIds.value.filter((id) => id !== productId);
  };

  const clearCart = () => {
    items.value = [];
    selectedIds.value = [];
    isDrawerOpen.value = false;
  };

  const openDrawer = () => {
    isDrawerOpen.value = true;
  };

  const closeDrawer = () => {
    isDrawerOpen.value = false;
  };

  return {
    items,
    itemCount,
    subTotal,
    selectedItems,
    selectedSubTotal,
    hasSelection,
    // should this be in store or component ?
    allSelected,
    isSelected,
    toggleSelected,
    toggleSelectAll,
    isDrawerOpen,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    openDrawer,
    closeDrawer,
  };
});
