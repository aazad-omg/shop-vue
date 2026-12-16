import { beforeEach, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { nextTick } from 'vue';
import { useCartStore } from '@/stores/cart';
import type { Product } from '@/types';

const createProduct = (id: string, price = 100): Product => ({
  id,
  name: `Product ${id}`,
  slug: `product-${id}`,
  subtitle: '',
  description: '',
  images: [],
  categories: [],
  price,
});

let cart: ReturnType<typeof useCartStore>;

beforeEach(() => {
  localStorage.removeItem('cart-items');
  localStorage.removeItem('cart-selected-ids');
  setActivePinia(createPinia());
  cart = useCartStore();
});

it('adds the same product to an existing cart line', () => {
  const product = createProduct('1');

  cart.addToCart(product, 3);
  cart.addToCart(product, 3);

  expect(cart.items).toEqual([{ product, quantity: 6 }]);
});

it('keeps different products in separate cart lines', () => {
  const firstProduct = createProduct('1');
  const secondProduct = createProduct('2');

  cart.addToCart(firstProduct, 2);
  cart.addToCart(secondProduct, 1);

  expect(cart.items).toEqual([
    { product: firstProduct, quantity: 2 },
    { product: secondProduct, quantity: 1 },
  ]);
});

it('defaults the added quantity to one', () => {
  const product = createProduct('1');

  cart.addToCart(product);

  expect(cart.items).toEqual([{ product, quantity: 1 }]);
});

it('does not add a product when the quantity is zero or negative', () => {
  const product = createProduct('1');

  cart.addToCart(product, 0);
  cart.addToCart(product, -2);

  expect(cart.items).toEqual([]);
});

it('removes an existing product and its selection', () => {
  const product = createProduct('1');
  cart.addToCart(product);

  cart.removeFromCart(product.id);

  expect(cart.items).toEqual([]);
  expect(cart.isSelected(product.id)).toBe(false);
});

it('leaves the cart unchanged when removing an unknown product', () => {
  const product = createProduct('1');
  cart.addToCart(product);

  cart.removeFromCart('unknown');

  expect(cart.items).toEqual([{ product, quantity: 1 }]);
});

it('updates quantities and recalculates the item count and subtotal', () => {
  const product = createProduct('1', 100);
  cart.addToCart(product, 2);

  cart.updateQuantity(product.id, 4);
  expect(cart.items[0]?.quantity).toBe(4);
  expect(cart.itemCount).toBe(1);
  expect(cart.subTotal).toBe(400);

  cart.updateQuantity(product.id, 3);
  expect(cart.items[0]?.quantity).toBe(3);
  expect(cart.subTotal).toBe(300);
});

it('removes a product when its updated quantity is zero or negative', () => {
  const firstProduct = createProduct('1');
  const secondProduct = createProduct('2');
  cart.addToCart(firstProduct);
  cart.addToCart(secondProduct);

  cart.updateQuantity(firstProduct.id, 0);
  cart.updateQuantity(secondProduct.id, -1);

  expect(cart.items).toEqual([]);
  expect(cart.isSelected(firstProduct.id)).toBe(false);
  expect(cart.isSelected(secondProduct.id)).toBe(false);
});

it('calculates selected items and subtotal as selection changes', () => {
  const firstProduct = createProduct('1', 100);
  const secondProduct = createProduct('2', 50);
  cart.addToCart(firstProduct, 2);
  cart.addToCart(secondProduct, 3);

  expect(cart.hasSelection).toBe(true);
  expect(cart.allSelected).toBe(true);
  expect(cart.selectedSubTotal).toBe(350);

  cart.toggleSelected(firstProduct.id);

  expect(cart.selectedItems).toEqual([{ product: secondProduct, quantity: 3 }]);
  expect(cart.selectedSubTotal).toBe(150);
  expect(cart.allSelected).toBe(false);

  cart.toggleSelectAll();

  expect(cart.selectedSubTotal).toBe(350);
  expect(cart.allSelected).toBe(true);

  cart.toggleSelectAll();

  expect(cart.selectedSubTotal).toBe(0);
  expect(cart.hasSelection).toBe(false);
});

it('clears cart items and selections', () => {
  const product = createProduct('1');
  cart.addToCart(product);

  cart.clearCart();

  expect(cart.items).toEqual([]);
  expect(cart.isSelected(product.id)).toBe(false);
});

it('persists cart items to local storage', async () => {
  const product = createProduct('1');
  cart.addToCart(product, 2);

  await nextTick();

  expect(JSON.parse(localStorage.getItem('cart-items') ?? '[]')).toEqual([
    { product, quantity: 2 },
  ]);
});

it('add two products, then remove one and check the remaining', () => {
  const firstProduct = createProduct('1');
  const secondProduct = createProduct('2');
  cart.addToCart(firstProduct);
  cart.addToCart(secondProduct);

  cart.removeFromCart(firstProduct.id);
  expect(cart.items).toEqual([{ product: secondProduct, quantity: 1 }]);
});

it('add two products and check total price', () => {
  const firstProduct = createProduct('1', 1000.277);
  const secondProduct = createProduct('2');
  cart.addToCart(firstProduct);
  cart.addToCart(secondProduct, 3);

  expect(cart.selectedSubTotal).toBeCloseTo(1300.28);
});
