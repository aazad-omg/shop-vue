import { expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useCartStore } from '@/stores/cart'
import type { Product } from '@/types'

it('adds a product to the cart', () => {
  localStorage.removeItem('cart-items')
  setActivePinia(createPinia())
  const cart = useCartStore()
  const product: Product = {
    id: '1',
    name: 'Watch',
    slug: 'watch',
    subtitle: '',
    description: '',
    images: [],
    categories: [],
    price: 100,
  }

  cart.addToCart(product, 3)

  cart.addToCart(product, 3)

  expect(cart.items).toEqual([{ product, quantity: 6 }])
})

it('remove a product to the cart', () => {
  localStorage.removeItem('cart-items')
  setActivePinia(createPinia())
  const cart = useCartStore()
  const productId = '2'

  cart.removeFromCart(productId)

  expect(cart.items).toEqual([])
})
