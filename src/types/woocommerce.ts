export interface WCStoreImage {
  id: number;
  src: string;
  thumbnail: string;
  srcset: string;
  sizes: string;
  name: string;
  alt: string;
}

export interface WCStorePrice {
  price: string;
  regular_price: string;
  sale_price: string;
  price_range: {
    min_amount: string;
    max_amount: string;
  } | null;
  currency_code: string;
  currency_symbol: string;
  currency_minor_unit: number;
  currency_decimal_separator: string;
  currency_thousand_separator: string;
  currency_prefix: string;
  currency_suffix: string;
}

export interface WCStoreCategoryRef {
  id: number;
  name: string;
  slug: string;
  link: string;
}

export interface WCStoreTagRef {
  id: number;
  name: string;
  slug: string;
  link: string;
}

export interface WCStoreAttributeTerm {
  id: number;
  name: string;
  slug: string;
}

export interface WCStoreAttribute {
  id: number;
  name: string;
  taxonomy: string;
  has_variations: boolean;
  terms: WCStoreAttributeTerm[];
}

export interface WCStoreVariationAttribute {
  name: string;
  value: string;
}

export interface WCStoreVariation {
  id: number;
  attributes: WCStoreVariationAttribute[];
}

export interface WCStoreAddToCart {
  text: string;
  description: string;
  url: string;
  minimum: number;
  maximum: number;
  multiple_of: number;
}

export interface WCStoreProduct {
  id: number;
  name: string;
  slug: string;
  parent: number;
  type: 'simple' | 'variable' | 'grouped' | 'external' | string;
  variation: string;
  permalink: string;
  sku: string;
  short_description: string;
  description: string;
  on_sale: boolean;
  prices: WCStorePrice;
  price_html: string;
  average_rating: string;
  review_count: number;
  images: WCStoreImage[];
  categories: WCStoreCategoryRef[];
  tags: WCStoreTagRef[];
  attributes: WCStoreAttribute[];
  variations: WCStoreVariation[];
  has_options: boolean;
  is_purchasable: boolean;
  is_in_stock: boolean;
  is_on_backorder: boolean;
  low_stock_remaining: number | null;
  sold_individually: boolean;
  add_to_cart: WCStoreAddToCart;
}

export interface WCStoreCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  parent: number;
  count: number;
  image: WCStoreImage | null;
  review_count: number;
  permalink: string;
}

export interface WCPaginatedResponse<T> {
  data: T[];
  total: number;
  totalPages: number;
}

export interface WCProductsQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  category?: string;
  category_operator?: 'in' | 'not_in' | 'and';
  tag?: string;
  featured?: boolean;
  on_sale?: boolean;
  min_price?: string;
  max_price?: string;
  orderby?: 'date' | 'modified' | 'id' | 'include' | 'title' | 'slug' | 'price' | 'popularity' | 'rating' | 'menu_order';
  order?: 'asc' | 'desc';
  stock_status?: ('instock' | 'outofstock' | 'onbackorder')[];
  include?: number[];
  exclude?: number[];
}

export class WCApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status = 0, code?: string) {
    super(message);
    this.name = 'WCApiError';
    this.status = status;
    this.code = code;
  }
}
