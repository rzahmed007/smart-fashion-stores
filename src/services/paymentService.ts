import { authApi, getAuthNonce } from './authApi';

export type SupportedPaymentGatewayId =
  | 'cod'
  | 'razorpay'
  | 'sfs_razorpay'
  | 'phonepe'
  | 'sfs_phonepe';

export interface PaymentMethodOption {
  id: SupportedPaymentGatewayId;
  label: string;
  description: string;
  enabled: boolean;
}

export interface PaymentGatewayAdapter {
  id: SupportedPaymentGatewayId;
  name: string;
  isConfigured: () => boolean;
}

const SFS_BASE_URL = (
  import.meta.env?.VITE_WC_STORE_URL || 'https://s.smartfashionstores.in/wp-json/wc/store/v1'
).replace(/\/wc\/store\/v1\/?$/, '/sfs/v1');

export interface RazorpayConfigResponse {
  enabled: boolean;
  key_id: string | null;
}

export interface RazorpayCreateOrderResponse {
  key_id: string;
  razorpay_order_id: string;
  amount: number;
  currency: string;
  order_id: number;
}

export interface RazorpayVerifyResponse {
  verified: boolean;
  status: string;
  order_id: number;
}

export interface RazorpayStatusResponse {
  order_id: number;
  status: string;
  is_paid: boolean;
}

const gatewayAdapters: Record<'cod' | 'razorpay' | 'phonepe', PaymentGatewayAdapter> = {
  cod: {
    id: 'cod',
    name: 'Cash on Delivery',
    isConfigured: () => true,
  },
  razorpay: {
    id: 'sfs_razorpay',
    name: 'Razorpay',
    isConfigured: () => true,
  },
  phonepe: {
    id: 'sfs_phonepe',
    name: 'PhonePe',
    isConfigured: () => true,
  },
};

export function isPhonePeCheckoutEnabled(
  env: { VITE_ENABLE_PHONEPE_CHECKOUT?: string; PROD?: boolean } = import.meta.env ?? {}
): boolean {
  if (env.VITE_ENABLE_PHONEPE_CHECKOUT === 'true') return true;
  if (env.VITE_ENABLE_PHONEPE_CHECKOUT === 'false') return false;
  // Keep PhonePe disabled in production by default until security and live configuration are approved.
  return !Boolean(env.PROD);
}

export async function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if ((window as unknown as { Razorpay?: unknown }).Razorpay) return true;

  return new Promise((resolve) => {
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

async function sfsPaymentRequest<T>(
  endpoint: string,
  options: { method?: 'GET' | 'POST'; body?: unknown; retryOnNonce?: boolean } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  const nonce = getAuthNonce();
  if (nonce) {
    headers['X-WP-Nonce'] = nonce;
  }

  const res = await fetch(`${SFS_BASE_URL}${endpoint}`, {
    method: options.method ?? 'GET',
    headers,
    credentials: 'include',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: 'no-store',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (data?.code === 'rest_cookie_invalid_nonce' && options.retryOnNonce !== false) {
      const refreshed = await authApi.bootstrapSession();
      if (refreshed.authenticated && refreshed.nonce) {
        return sfsPaymentRequest<T>(endpoint, { ...options, retryOnNonce: false });
      }
    }
    throw new Error(
      typeof data?.message === 'string' ? data.message : `Payment request failed (${res.status})`
    );
  }
  return data as T;
}

function assertValidOrderCredentials(orderId: number, orderKey: string): void {
  if (!Number.isInteger(orderId) || orderId <= 0) {
    throw new Error('Invalid order ID. Please retry checkout.');
  }
  if (typeof orderKey !== 'string' || orderKey.trim().length === 0) {
    throw new Error('Missing order authorization key. Please retry checkout.');
  }
}

export const razorpayApi = {
  getConfig(): Promise<RazorpayConfigResponse> {
    return sfsPaymentRequest<RazorpayConfigResponse>('/payments/razorpay/config');
  },
  createOrder(payload: { order_id: number; order_key: string }): Promise<RazorpayCreateOrderResponse> {
    assertValidOrderCredentials(payload.order_id, payload.order_key);
    return sfsPaymentRequest<RazorpayCreateOrderResponse>('/payments/razorpay/create-order', {
      method: 'POST',
      body: payload,
    });
  },
  verifyPayment(payload: {
    order_id: number;
    order_key: string;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }): Promise<RazorpayVerifyResponse> {
    assertValidOrderCredentials(payload.order_id, payload.order_key);
    return sfsPaymentRequest<RazorpayVerifyResponse>('/payments/razorpay/verify', {
      method: 'POST',
      body: payload,
    });
  },
  getOrderStatus(payload: { order_id: number; order_key: string }): Promise<RazorpayStatusResponse> {
    assertValidOrderCredentials(payload.order_id, payload.order_key);
    return sfsPaymentRequest<RazorpayStatusResponse>('/payments/razorpay/status', {
      method: 'POST',
      body: payload,
    });
  },
};

export interface PhonePeConfigResponse {
  enabled: boolean;
  environment: 'uat' | 'production';
}

export interface PhonePeInitiateResponse {
  order_id: number;
  merchant_order_id: string;
  redirect_url: string;
}

export interface AuthoritativeOrderItem {
  productId: string;
  name: string;
  slug: string;
  image: string;
  quantity: number;
  price: number;
  total: number;
}

export interface AuthoritativeOrderDetails {
  order_id: number;
  order_number: string;
  status: string;
  created_at: string;
  payment_method: string;
  payment_method_title: string;
  transaction_id: string;
  subtotal: number;
  discount: number;
  tax: number;
  shipping: number;
  total: number;
  shipping_method: string;
  customer: {
    fullName: string;
    email: string;
    phone: string;
  };
  shipping_address: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: AuthoritativeOrderItem[];
}

export interface PhonePeStatusResponse {
  order_id: number;
  status: string;
  is_paid: boolean;
  order?: AuthoritativeOrderDetails;
}

export const phonepeApi = {
  getConfig(): Promise<PhonePeConfigResponse> {
    return sfsPaymentRequest<PhonePeConfigResponse>('/payments/phonepe/config');
  },
  initiate(payload: {
    order_id: number;
    order_key: string;
    redirect_url: string;
  }): Promise<PhonePeInitiateResponse> {
    assertValidOrderCredentials(payload.order_id, payload.order_key);
    return sfsPaymentRequest<PhonePeInitiateResponse>('/payments/phonepe/initiate', {
      method: 'POST',
      body: payload,
    });
  },
  getStatus(payload: { order_id: number; order_key: string }): Promise<PhonePeStatusResponse> {
    assertValidOrderCredentials(payload.order_id, payload.order_key);
    return sfsPaymentRequest<PhonePeStatusResponse>('/payments/phonepe/status', {
      method: 'POST',
      body: payload,
    });
  },
};

export const paymentService = {
  getAvailableMethods(
    wcPaymentMethods: string[],
    razorpayBackendEnabled = false,
    phonepeBackendEnabled = false
  ): PaymentMethodOption[] {
    const methods: PaymentMethodOption[] = [];

    if (wcPaymentMethods.includes('cod') && gatewayAdapters.cod.isConfigured()) {
      methods.push({
        id: 'cod',
        label: 'Cash on Delivery',
        description: 'Pay in cash or UPI upon delivery.',
        enabled: true,
      });
    }

    if (
      razorpayBackendEnabled &&
      (wcPaymentMethods.includes('sfs_razorpay') || wcPaymentMethods.includes('razorpay')) &&
      gatewayAdapters.razorpay.isConfigured()
    ) {
      methods.push({
        id: 'sfs_razorpay',
        label: 'Razorpay (UPI / Cards / NetBanking)',
        description: 'Pay securely online via Razorpay.',
        enabled: true,
      });
    }

    if (
      phonepeBackendEnabled &&
      (wcPaymentMethods.includes('sfs_phonepe') || wcPaymentMethods.includes('phonepe')) &&
      gatewayAdapters.phonepe.isConfigured()
    ) {
      methods.push({
        id: 'sfs_phonepe',
        label: 'PhonePe (UPI / Cards / NetBanking)',
        description: 'Pay securely online via PhonePe.',
        enabled: true,
      });
    }

    return methods;
  },
};
