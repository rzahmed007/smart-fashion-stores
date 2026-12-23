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
  taxonomy?: string | null;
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

export interface WCStoreCartItemTotals {
  line_subtotal: string;
  line_subtotal_tax: string;
  line_total: string;
  line_total_tax: string;
  currency_code: string;
  currency_symbol: string;
  currency_minor_unit: number;
}

export interface WCStoreCartItem {
  key: string;
  id: number;
  quantity: number;
  quantity_limits: {
    minimum: number;
    maximum: number;
    multiple_of: number;
    editable: boolean;
  };
  name: string;
  short_description: string;
  description: string;
  sku: string;
  low_stock_remaining: number | null;
  backorders_allowed: boolean;
  show_backorder_badge: boolean;
  sold_individually: boolean;
  permalink: string;
  images: WCStoreImage[];
  variation: { attribute: string; value: string }[];
  prices: WCStorePrice;
  totals: WCStoreCartItemTotals;
}

export interface WCStoreCartCoupon {
  code: string;
  discount_type: string;
  totals: {
    total_discount: string;
    total_discount_tax: string;
    currency_minor_unit: number;
  };
}

export interface WCStoreShippingRate {
  rate_id: string;
  name: string;
  description: string;
  delivery_time: string;
  price: string;
  taxes: string;
  instance_id: number;
  method_id: string;
  meta_data: { key: string; value: string }[];
  selected: boolean;
  currency_code: string;
  currency_symbol: string;
  currency_minor_unit: number;
}

export interface WCStoreShippingPackage {
  package_id: number;
  name: string;
  destination: WCStoreAddress;
  items: { key: string; name: string; quantity: number }[];
  shipping_rates: WCStoreShippingRate[];
}

export interface WCStoreCartTotals {
  total_items: string;
  total_items_tax: string;
  total_fees: string;
  total_fees_tax: string;
  total_discount: string;
  total_discount_tax: string;
  total_shipping: string;
  total_shipping_tax: string;
  total_price: string;
  total_tax: string;
  currency_code: string;
  currency_symbol: string;
  currency_minor_unit: number;
}

export interface WCStoreAddress {
  first_name: string;
  last_name: string;
  company?: string;
  address_1: string;
  address_2?: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  email?: string;
  phone?: string;
}

export interface WCStoreCart {
  coupons: WCStoreCartCoupon[];
  shipping_rates: WCStoreShippingPackage[];
  shipping_address: WCStoreAddress;
  billing_address: WCStoreAddress;
  items: WCStoreCartItem[];
  items_count: number;
  items_weight: number;
  cross_sells: WCStoreProduct[];
  needs_payment: boolean;
  needs_shipping: boolean;
  has_calculated_shipping: boolean;
  totals: WCStoreCartTotals;
  payment_methods: string[];
  errors: { code: string; message: string }[];
}

export interface WCStoreCheckoutPayload {
  billing_address: WCStoreAddress;
  shipping_address: WCStoreAddress;
  customer_note?: string;
  payment_method: string;
  payment_data?: { key: string; value: string }[];
}

export interface WCStoreCheckoutResponse {
  order_id: number;
  status: string;
  order_key: string;
  customer_note: string;
  customer_id: number;
  billing_address: WCStoreAddress;
  shipping_address: WCStoreAddress;
  payment_method: string;
  payment_result: {
    payment_status: 'success' | 'failure' | 'pending' | 'error';
    payment_details: { key: string; value: string }[];
    redirect_url: string;
  };
}
