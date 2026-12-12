export interface ProductColorOption {
  name: string;
  hex: string;
  images?: string[];
}

export interface ProductSizeOption {
  label: string;
  inStock: boolean;
  stockCount?: number;
}

export interface ProductVariant {
  sku: string;
  color: string;
  size: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
}

export interface ProductAttributes {
  fabric?: string;
  occasion?: string;
  pattern?: string;
  style?: string;
  sleeveLength?: string;
  neck?: string;
  care?: string;
  fit?: string;
  craft?: string;
  length?: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  category: string;
  categorySlug: string;
  collections: string[];
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  isNew?: boolean;
  isBestseller?: boolean;
  isFeatured?: boolean;
  inStock: boolean;
  lowStockThreshold?: number;
  totalStock: number;
  images: string[];
  colors: ProductColorOption[];
  sizes: ProductSizeOption[];
  variants?: ProductVariant[];
  attributes: ProductAttributes;
  description: string;
  fabricAndCare: string[];
  shippingAndReturns: string[];
  tags: string[];
  seoTitle?: string;
  seoDesc?: string;
  createdAt: string;
}

export interface FilterGroupConfig {
  key:
    | 'color'
    | 'category'
    | 'fabric'
    | 'occasion'
    | 'pattern'
    | 'price'
    | 'size'
    | 'style'
    | 'sleeveLength'
    | 'neck'
    | 'availability'
    | 'discount';
  label: string;
  type: 'swatch' | 'checkbox' | 'range';
}

export interface Collection {
  id: string;
  slug: string;
  title: string;
  description: string;
  image: string;
  bannerImage?: string;
  productCount?: number;
  seoTitle?: string;
  seoDesc?: string;
  filterGroups: FilterGroupConfig[];
}

export type SortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'newest'
  | 'bestselling';

export interface ProductFilterParams {
  collectionSlug?: string;
  q?: string;
  color?: string[];
  category?: string[];
  fabric?: string[];
  occasion?: string[];
  pattern?: string[];
  size?: string[];
  style?: string[];
  sleeveLength?: string[];
  neck?: string[];
  availability?: string[];
  discount?: string[];
  minPrice?: number;
  maxPrice?: number;
  sort?: SortOption;
  page?: number;
  limit?: number;
}
