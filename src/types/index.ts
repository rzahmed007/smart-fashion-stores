export type ProductSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL' | '3XL' | 'Free Size';

export type OccasionType = 'Daily Wear' | 'Festive Wear' | 'Party Wear' | 'Wedding Wear';

export type CategorySlug = string;

export interface ColorVariant {
  name: string;
  hex: string;
  image?: string;
  railImage?: string;
  price?: number;
  originalPrice?: number;
  sizes?: SizeStock[];
}

export interface SizeStock {
  size: ProductSize;
  inStock: boolean;
  stockCount: number;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  shortSubtitle: string;
  description: string;
  category: string;
  categorySlug: CategorySlug;
  collectionSlug?: string;
  price: number;
  originalPrice?: number;
  images: string[];
  railImage?: string;
  colors: ColorVariant[];
  sizes: SizeStock[];
  fabric: string;
  occasion: OccasionType[];
  badge?: 'New Arrival' | 'Best Seller' | 'Limited Edition';
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  rating: number;
  reviewCount: number;
  careInstructions: string;
}

export interface Category {
  id: string;
  name: string;
  slug: CategorySlug;
  description: string;
  image: string;
  productCount: number;
  subcategories: { label: string; slug: string }[];
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  image: string;
  ctaText: string;
}

export interface OccasionItem {
  id: string;
  name: OccasionType;
  slug: string;
  subtitle: string;
  image: string;
}

export interface HeroSlide {
  id: string;
  collectionName: string;
  headline: string;
  description: string;
  image: string;
  mobileImage?: string;
  primaryCta: { label: string; to: string };
  secondaryCta: { label: string; to: string };
}

export interface Testimonial {
  id: string;
  customerName: string;
  city: string;
  rating: number;
  quote: string;
  purchasedItem: string;
  isSample: boolean;
}

export interface CartItem {
  id: string;
  productId: string;
  sku?: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  originalPrice?: number;
  selectedColor: ColorVariant;
  selectedSize: ProductSize;
  quantity: number;
  fabric: string;
}

export type OrderStatus =
  | 'Order Placed'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface CustomerProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
}

export interface SavedAddress {
  id: string;
  label: 'Home' | 'Work' | 'Other';
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface OrderAddressFields {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country?: string;
}

export interface OrderSummary {
  orderId: string;
  orderKey?: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  couponDiscount: number;
  couponCode?: string;
  shipping: number;
  tax?: number;
  total: number;
  paymentMethod: 'cod' | 'sfs_razorpay' | 'razorpay' | 'sfs_phonepe' | 'phonepe';
  paymentStatus?: 'paid' | 'cod' | 'pending';
  transactionId?: string;
  deliveryOption: 'standard' | 'express';
  shippingMethodLabel?: string;
  customer: {
    fullName: string;
    email: string;
    phone: string;
    countryCode?: string;
  };
  shippingAddress: OrderAddressFields;
  billingAddress?: OrderAddressFields;
  notes?: string;
  mode: 'cart' | 'buy-now';
  status: OrderStatus;
  estimatedDeliveryLabel?: string;
  isDemo?: boolean;
}
