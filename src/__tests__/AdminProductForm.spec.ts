import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { ref } from 'vue'
import AdminProductForm from '@/components/admin/AdminProductForm.vue'

vi.mock('@/services', () => ({
  createProduct: vi.fn(),
  getImagePathFromPublicUrl: vi.fn(),
  getPublicImageUrl: vi.fn(),
  removeImage: vi.fn(),
  updateProduct: vi.fn(),
  uploadImage: vi.fn(),
}))

vi.mock('@/composables', () => ({
  useCategories: () => ({
    categories: ref([]),
    isLoading: ref(false),
    error: ref(''),
    fetchCategories: vi.fn(),
  }),
  useProducts: () => ({
    isLoading: ref(false),
    error: ref(''),
    fetchProductById: vi.fn().mockResolvedValue({
      images: ['https://example.com/saved.jpg'],
      name: 'Product',
      slug: 'product',
      subtitle: 'Subtitle',
      price: 10,
      description: 'Description',
      categories: [],
    }),
  }),
}))

vi.mock('vue-router', () => ({
  useRoute: () => ({ params: { id: '1' } }),
  useRouter: () => ({ push: vi.fn() }),
}))

describe('admin product image preview', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    vi.unstubAllGlobals()
  })

  it('previews saved and selected images and preserves image removal', async () => {
    const revokeObjectURL = vi.fn()
    vi.stubGlobal(
      'URL',
      Object.assign(class extends URL {}, {
        createObjectURL: vi
          .fn()
          .mockReturnValueOnce('blob:selected-image')
          .mockReturnValueOnce('blob:unnamed-image'),
        revokeObjectURL,
      }),
    )

    const wrapper = mount(AdminProductForm, {
      props: { mode: 'edit' },
      attachTo: document.body,
      global: { stubs: { RichTextEditor: true } },
    })
    await flushPromises()

    await wrapper.get('[aria-label="Preview product image 1"]').trigger('click')
    await flushPromises()
    expect(document.querySelector('[role="dialog"] img')?.getAttribute('src')).toBe(
      'https://example.com/saved.jpg',
    )
    expect(document.querySelector('[role="dialog"] [data-slot="dialog-title"]')?.textContent).toBe(
      'Product image 1',
    )
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flushPromises()
    expect(document.querySelector('[role="dialog"]')).toBeNull()

    const input = wrapper.get<HTMLInputElement>('input[type="file"]')
    Object.defineProperty(input.element, 'files', {
      configurable: true,
      value: [
        new File(['image'], 'new.png', { type: 'image/png' }),
        new File(['image'], '', { type: 'image/png' }),
      ],
    })
    await input.trigger('change')
    await wrapper.get('[aria-label="Preview product image 2"]').trigger('click')
    await flushPromises()
    expect(document.querySelector('[role="dialog"] img')?.getAttribute('src')).toBe(
      'blob:selected-image',
    )
    expect(document.querySelector('[role="dialog"] [data-slot="dialog-title"]')?.textContent).toBe(
      'new.png',
    )

    document.querySelector<HTMLButtonElement>('[role="dialog"] [data-slot="dialog-close"]')?.click()
    await flushPromises()
    await wrapper.get('[aria-label="Preview product image 3"]').trigger('click')
    await flushPromises()
    expect(document.querySelector('[role="dialog"] [data-slot="dialog-title"]')?.textContent).toBe(
      'Product image 3',
    )
    document.querySelector<HTMLButtonElement>('[role="dialog"] [data-slot="dialog-close"]')?.click()
    await flushPromises()
    await wrapper.get('[aria-label="Remove product image 3"]').trigger('click')
    await wrapper.get('[aria-label="Remove product image 2"]').trigger('click')
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:selected-image')
    expect(wrapper.find('[aria-label="Preview product image 2"]').exists()).toBe(false)
    expect(document.querySelector('[role="dialog"]')).toBeNull()
    wrapper.unmount()
  })
})
