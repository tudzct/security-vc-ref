export interface FilterOption {
  slug: string;
  name: string;
}

export interface FilterOptions {
  currency: 'USD';
  categories: FilterOption[];
  brands: FilterOption[];
  tags: FilterOption[];
  priceRange: { min: number; max: number } | null;
}

export interface ProductCard {
  id: string;
  slug: string;
  name: string;
  imageUrl: string;
  price: number;
  compareAtPrice: number | null;
  currency: 'USD';
  ratingAverage: number | null;
  reviewCount: number;
  badge: string | null;
}

export interface ProductResults {
  items: ProductCard[];
  pagination: { page: number; pageSize: 24; totalItems: number; totalPages: number };
}

export type ProductSort = 'popular' | 'price_asc' | 'price_desc' | 'newest';

export interface ProductQuery {
  q?: string;
  category?: string;
  brand: string[];
  tag: string[];
  minPrice?: number;
  maxPrice?: number;
  rating?: '5';
  sort: ProductSort;
  page: number;
}
