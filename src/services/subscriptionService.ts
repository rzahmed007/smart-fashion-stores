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
    payload: WhatsAppSubscriptionPayload
  ): Promise<WhatsAppSubscriptionResponse> {
    void payload;
    return {
      success: false,
      message:
        'WhatsApp subscription service is not yet connected. Please check back soon.',
    };
  },
};
