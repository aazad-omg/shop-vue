import { supabase } from '@/supabase';
import type {
  Category,
  CreateProductInput,
  FetchProductsByCategoriesOptions,
  FetchProductsOptions,
  Product,
  ProductWithCategories,
  UpdateProductInput,
} from '@/types';

export async function fetchCategories(signal?: AbortSignal): Promise<Category[]> {
  let query = supabase
    .from('categories')
    .select('id, name, slug')
    .order('name', { ascending: true });

  if (signal) {
    query = query.abortSignal(signal);
  }

  const response = await query;

  if (response.error) throw response.error;

  return (response.data as Category[] | null) ?? [];
}

export async function fetchProductBrands(
  categoryId: string | undefined,
  signal: AbortSignal,
): Promise<string[]> {
  const brands = new Set<string>();
  const pageSize = 1000;
  let from = 0;

  while (true) {
    let query = supabase.from('products').select(
      `*,
        product_categories!inner (
          category_id,
          categories (name)
        )`,
    );

    if (categoryId !== undefined) {
      query = query.eq('product_categories.category_id', categoryId);
    }

    const response = await query
      .not('brand', 'is', null)
      .order('brand', { ascending: true })
      .order('id', { ascending: true })
      .range(from, from + pageSize - 1)
      .abortSignal(signal);

    if (response.error) throw response.error;

    const rows = (response.data ?? []) as Array<{ brand?: string | null }>;
    for (const { brand } of rows) {
      const normalizedBrand = brand?.trim();
      if (normalizedBrand) brands.add(normalizedBrand);
    }

    if (rows.length < pageSize) break;
    from += pageSize;
  }

  return Array.from(brands).sort((a, b) => a.localeCompare(b));
}

export async function createCategory(name: string, slug: string): Promise<Category> {
  const response = await supabase
    .from('categories')
    .insert({ name, slug })
    .select('id, name, slug')
    .single();

  if (response.error) throw response.error;

  return response.data as Category;
}

export async function deleteCategory(id: string): Promise<void> {
  const response = await supabase.from('categories').delete().eq('id', id);

  if (response.error) throw response.error;
}

export async function deleteProducts(ids: string[]): Promise<string[]> {
  if (!ids.length) return [];

  const categoriesResponse = await supabase
    .from('product_categories')
    .delete()
    .in('product_id', ids);

  if (categoriesResponse.error) throw categoriesResponse.error;

  const response = await supabase.from('products').delete().in('id', ids).select('id');

  if (response.error) throw response.error;

  return ((response.data ?? []) as Array<{ id: string }>).map(({ id }) => id);
}

export async function deleteProduct(id: string): Promise<void> {
  await deleteProducts([id]);
}

export async function createProduct(product: CreateProductInput): Promise<void> {
  const { categories, ...productData } = product;
  const response = await supabase.from('products').insert(productData).select('id').single();

  if (response.error) throw response.error;

  const createdProduct = response.data as { id: string };
  const categoryLinks = categories.map((categoryId) => ({
    product_id: createdProduct.id,
    category_id: categoryId,
  }));

  if (categoryLinks.length) {
    const categoriesResponse = await supabase.from('product_categories').insert(categoryLinks);
    if (categoriesResponse.error) {
      await supabase.from('products').delete().eq('id', createdProduct.id);
      throw categoriesResponse.error;
    }
  }
}

export async function updateProduct(product: UpdateProductInput): Promise<void> {
  const { id, categories, ...productData } = product;
  const response = await supabase.from('products').update(productData).eq('id', id);

  if (response.error) throw response.error;

  const deleteResponse = await supabase.from('product_categories').delete().eq('product_id', id);

  if (deleteResponse.error) throw deleteResponse.error;

  if (categories.length) {
    const categoryLinks = categories.map((categoryId) => ({
      product_id: id,
      category_id: categoryId,
    }));
    const categoriesResponse = await supabase.from('product_categories').insert(categoryLinks);

    if (categoriesResponse.error) throw categoriesResponse.error;
  }
}

function toProductWithCategories({
  product_categories,
  ...product
}: ProductWithCategories): Product {
  return {
    ...product,
    categories:
      product_categories?.filter(
        (category): category is Pick<Category, 'id' | 'name'> => category.id !== null,
      ) ?? [],
  };
}

async function fetchProductPage(
  { searchTerm, minPrice, maxPrice, brands, excludeId, from, to, signal }: FetchProductsOptions,
  categoryIds?: string | string[],
): Promise<{ products: Product[]; totalCount: number }> {
  if (Array.isArray(categoryIds) && categoryIds.length === 0) {
    return { products: [], totalCount: 0 };
  }

  let query = supabase.from('products').select(
    categoryIds !== undefined
      ? `*,
        product_categories!inner (
          ...categories (id, name)
        )`
      : '*, product_categories(...categories(id, name))',
    { count: 'exact' },
  );
  const normalizedSearchTerm = searchTerm?.trim();

  if (normalizedSearchTerm) {
    query = query.ilike('name', `%${normalizedSearchTerm}%`);
  }
  if (minPrice !== undefined) {
    query = query.gte('price', minPrice);
  }
  if (maxPrice !== undefined) {
    query = query.lte('price', maxPrice);
  }
  if (brands?.length) {
    query = query.in('brand', brands);
  }
  if (Array.isArray(categoryIds)) {
    query = query.in('product_categories.category_id', categoryIds);
  } else if (categoryIds !== undefined) {
    query = query.eq('product_categories.category_id', categoryIds);
  }
  if (excludeId !== undefined) {
    query = query.neq('id', excludeId);
  }

  const response = await query
    .order('name', { ascending: true })
    .order('id', { ascending: true })
    .range(from, to)
    .abortSignal(signal);

  if (response.error) throw response.error;
  if (response.count === null) {
    throw new Error('Could not determine the total number of products');
  }

  const products = ((response.data ?? []) as ProductWithCategories[]).map(toProductWithCategories);

  return {
    products,
    totalCount: response.count,
  };
}

export function fetchProducts(options: FetchProductsOptions) {
  return fetchProductPage(options);
}

export async function fetchAllProducts(signal?: AbortSignal): Promise<Product[]> {
  const pageSize = 1000;
  const rows: ProductWithCategories[] = [];
  let from = 0;

  while (true) {
    let query = supabase
      .from('products')
      .select('*, product_categories(...categories(id, name))')
      .order('name', { ascending: true })
      .order('id', { ascending: true })
      .range(from, from + pageSize - 1);

    if (signal) {
      query = query.abortSignal(signal);
    }

    const response = await query;

    if (response.error) throw response.error;

    const chunk = (response.data ?? []) as ProductWithCategories[];
    rows.push(...chunk);
    if (chunk.length < pageSize) break;
    from += pageSize;
  }

  return rows.map(toProductWithCategories);
}

export function fetchProductsByCategories({
  categoryId,
  ...options
}: FetchProductsByCategoriesOptions) {
  return fetchProductPage(options, categoryId);
}

export function fetchProductsByCategoryIds(
  categoryIds: string[],
  options: FetchProductsOptions,
) {
  return fetchProductPage(options, categoryIds);
}

export async function fetchProductById(id: string, signal: AbortSignal): Promise<Product | null> {
  const response = await supabase
    .from('products')
    .select('*, product_categories(...categories(id, name))')
    .eq('id', id)
    .abortSignal(signal)
    .maybeSingle();

  if (response.error) throw response.error;
  if (!response.data) return null;

  return toProductWithCategories(response.data as ProductWithCategories);
}
