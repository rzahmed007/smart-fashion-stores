export interface PaymentMethodOption {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
}

/**
 * Modular payment gateway registry.
 * Currently only Cash on Delivery ('cod') is supported when enabled in WooCommerce.
 * Online payment gateways (e.g., Razorpay, Stripe) can be registered here in Phase 5.
 */
export const paymentService = {
  getAvailableMethods(wcPaymentMethods: string[]): PaymentMethodOption[] {
    const methods: PaymentMethodOption[] = [];

    if (wcPaymentMethods.includes('cod')) {
      methods.push({
        id: 'cod',
        label: 'Cash on Delivery',
        description: 'Pay in cash or UPI upon delivery.',
        enabled: true,
      });
    }

    return methods;
  },
};
