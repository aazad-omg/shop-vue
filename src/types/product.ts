export type FetchProductsOptions = {
  searchTerm?: string
  minPrice?: number
  maxPrice?: number
  brands?: string[]
  excludeId?: number
  from: number
  to: number
  signal: AbortSignal
}

export type FetchProductsByCategoriesOptions = FetchProductsOptions & {
  categoryId: string
}

export type Product = {
  id: number
  images: string[]
  name: string
  slug: string
  subtitle: string
  brand?: string | null
  categories: string[]
  price: number
  description: string
  stock?: number
  is_active?: boolean
}

export type CreateProductInput = {
  images: string[]
  name: string
  slug: string
  subtitle: string
  brand: string
  categories: string[]
  price: number
  stock: number
  is_active: boolean
  description: string
}

export type UpdateProductInput = CreateProductInput & {
  id: string
}

export type Category = {
  id: string
  name: string
  slug: string
}
