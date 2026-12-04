export interface WhatsAppSubscriptionPayload {
  phone: string;
  consent: boolean;
}

export interface WhatsAppSubscriptionResponse {
  success: boolean;
  message: string;
}

export const subscriptionService = {
  async subscribeWhatsApp(
    _payload: WhatsAppSubscriptionPayload
  ): Promise<WhatsAppSubscriptionResponse> {
    return {
      success: false,
      message:
        'WhatsApp subscription service is not yet connected. Please check back soon.',
    };
  },
};
