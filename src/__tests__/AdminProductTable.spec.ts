import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import AdminProductTable from '@/components/admin/AdminProductTable.vue'
import type { Product } from '@/types'

function product(id: string, name: string, price: number): Product {
  return {
    id,
    name,
    price,
    slug: name.toLowerCase(),
    subtitle: '',
    description: '',
    images: [],
    categories: [],
  }
}

describe('admin product table sorting', () => {
  it('initially sorts by name and toggles name and price in both directions', async () => {
    const wrapper = mount(AdminProductTable, {
      props: { products: [product('1', 'Banana', 10), product('2', 'Apple', 20)] },
      global: { stubs: { RouterLink: true } },
    })
    const names = () => wrapper.findAll('tbody tr').map((row) => row.get('td p').text())
    const nameHeader = wrapper.findAll('th')[0]!
    const priceHeader = wrapper.findAll('th')[3]!

    expect(names()).toEqual(['Apple', 'Banana'])
    expect(nameHeader.attributes('aria-sort')).toBe('ascending')

    await nameHeader.get('button').trigger('click')
    expect(names()).toEqual(['Banana', 'Apple'])
    expect(nameHeader.attributes('aria-sort')).toBe('descending')

    await nameHeader.get('button').trigger('click')
    expect(names()).toEqual(['Apple', 'Banana'])
    expect(nameHeader.attributes('aria-sort')).toBe('ascending')

    await priceHeader.get('button').trigger('click')
    expect(names()).toEqual(['Apple', 'Banana'])
    expect(priceHeader.attributes('aria-sort')).toBe('descending')

    await priceHeader.get('button').trigger('click')
    expect(names()).toEqual(['Banana', 'Apple'])
    expect(priceHeader.attributes('aria-sort')).toBe('ascending')

    await wrapper.setProps({ products: [product('3', 'Cherry', 30), product('4', 'Date', 5)] })
    expect(names()).toEqual(['Date', 'Cherry'])
    wrapper.unmount()
  })
})
