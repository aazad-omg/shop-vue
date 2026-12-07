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
  categories: string[];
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
  limit?: number;
  excludeId?: string;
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
