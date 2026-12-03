export type SupportedPaymentGatewayId = 'cod' | 'razorpay' | 'phonepe';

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

const gatewayAdapters: Record<SupportedPaymentGatewayId, PaymentGatewayAdapter> = {
  cod: {
    id: 'cod',
    name: 'Cash on Delivery',
    isConfigured: () => true,
  },
  razorpay: {
    id: 'razorpay',
    name: 'Razorpay',
    // Enabled in Phase 5 when Razorpay keys & backend webhook verification are configured.
    isConfigured: () => false,
  },
  phonepe: {
    id: 'phonepe',
    name: 'PhonePe',
    // Enabled in Phase 5 when PhonePe merchant credentials & callback are configured.
    isConfigured: () => false,
  },
};

export const paymentService = {
  getAvailableMethods(wcPaymentMethods: string[]): PaymentMethodOption[] {
    const methods: PaymentMethodOption[] = [];

    if (wcPaymentMethods.includes('cod') && gatewayAdapters.cod.isConfigured()) {
      methods.push({
        id: 'cod',
        label: 'Cash on Delivery',
        description: 'Pay in cash or UPI upon delivery.',
        enabled: true,
      });
    }

    if (wcPaymentMethods.includes('razorpay') && gatewayAdapters.razorpay.isConfigured()) {
      methods.push({
        id: 'razorpay',
        label: 'Razorpay (UPI / Cards / NetBanking)',
        description: 'Pay securely online via Razorpay.',
        enabled: true,
      });
    }

    if (wcPaymentMethods.includes('phonepe') && gatewayAdapters.phonepe.isConfigured()) {
      methods.push({
        id: 'phonepe',
        label: 'PhonePe',
        description: 'Pay securely via PhonePe UPI.',
        enabled: true,
      });
    }

    return methods;
  },
};
