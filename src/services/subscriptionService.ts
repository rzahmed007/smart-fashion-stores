export interface WhatsAppSubscriptionPayload {
  phone: string;
  consent: boolean;
}

export interface WhatsAppSubscriptionResponse {
  success: boolean;
  message: string;
}

<<<<<<< HEAD
=======
const STORAGE_KEY = 'sfs_whatsapp_subscribers_demo';
const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;

>>>>>>> origin/Juned
export const subscriptionService = {
  async subscribeWhatsApp(
    _payload: WhatsAppSubscriptionPayload
  ): Promise<WhatsAppSubscriptionResponse> {
<<<<<<< HEAD
    return {
      success: false,
      message:
        'WhatsApp subscription service is not yet connected. Please check back soon.',
=======
    const normalized = payload.phone.replace(/\D/g, '');
    if (!INDIAN_MOBILE_REGEX.test(normalized)) {
      return {
        success: false,
        message: 'Please enter a valid 10-digit Indian mobile number (starting with 6–9).',
      };
    }
    if (!payload.consent) {
      return {
        success: false,
        message: 'Please confirm WhatsApp communication consent to continue.',
      };
    }

    // Simulated network latency for realistic demo submission feedback
    await new Promise((resolve) => window.setTimeout(resolve, 280));

    // Demo simulation persisted locally with duplicate guard
    try {
      const existingRaw = localStorage.getItem(STORAGE_KEY);
      const existing: string[] = existingRaw ? JSON.parse(existingRaw) : [];
      if (existing.includes(normalized)) {
        return {
          success: false,
          message:
            'This mobile number is already registered in your local demo preview circle (no real WhatsApp message was sent).',
        };
      }
      existing.push(normalized);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    } catch {
      return {
        success: false,
        message: 'Unable to save demo subscription in this browser session.',
      };
    }

    return {
      success: true,
      message: `Demo Confirmed: +91 ${normalized} added to the Private Preview Circle. (Frontend demo only — no real WhatsApp message has been sent.)`,
>>>>>>> origin/Juned
    };
  },
};
