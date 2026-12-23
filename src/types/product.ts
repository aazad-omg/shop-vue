export type FetchProductsOptions = {
  searchTerm?: string;
  minPrice?: number;
  maxPrice?: number;
  brands?: string[];
  excludeId?: string;
  from: number;
  to: number;
  signal: AbortSignal;
};

export type FetchProductsByCategoriesOptions = FetchProductsOptions & {
  categoryId: string;
};
export type Product = {
  id: string;
  images: string[];
  name: string;
  slug: string;
  subtitle: string;
  brand?: string | null;
  categories: Pick<Category, 'id' | 'name'>[];
  price: number;
  description: string;
  stock?: number;
  is_active?: boolean;
};

export type ProductOptions = {
  searchTerm?: string;
  minPrice?: number;
  maxPrice?: number;
  brands?: string[];
  categoryId?: string;
  categoryIds?: string[];
  limit?: number;
  excludeId?: string;
};

export type FilterInputs = {
  minPriceInput: number | '';
  maxPriceInput: number | '';
  selectedBrands: string[];
};

export type ValidatedField<T> = {
  $model: T;
  $invalid: boolean;
  $error: boolean;
  $errors: { $message: unknown }[];
};

export type ProductValidation = {
  name: ValidatedField<string>;
  brand: ValidatedField<string>;
  slug: ValidatedField<string>;
  subtitle: ValidatedField<string>;
  price: ValidatedField<number>;
  stock: ValidatedField<number>;
  categories: ValidatedField<string[]>;
  description: ValidatedField<string>;
};

export type ProductBannerSlide = {
  image: string;
  alt: string;
};

export type ProductCardProps = {
  product: Product;
  addToCart: () => void;
};

export type ProductSampleReview = {
  id: string;
  rating: number;
  date: string;
  title: string;
  body: string;
  author: string;
  verified: boolean;
};

export type ProductWithCategories = Omit<Product, 'categories'> & {
  product_categories: Array<Pick<Category, 'id' | 'name'> | { id: null; name: null }> | null;
};

export type CreateProductInput = {
  images: string[];
  name: string;
  slug: string;
  subtitle: string;
  brand: string;
  categories: string[];
  price: number;
  stock: number;
  is_active: boolean;
  description: string;
};

export type UpdateProductInput = CreateProductInput & {
  id: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
};
