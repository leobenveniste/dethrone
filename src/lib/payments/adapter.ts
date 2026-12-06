export interface CheckoutRequest {
  mode: "new" | "boost";
  contenderId?: string;
  amountCents: number;
  title: string;
  slug?: string;
}

export interface CheckoutResponse {
  status: "unconfigured" | "redirect";
  checkoutUrl?: string;
  message: string;
}

/**
 * Payment-agnostic adapter interface.
 * Intentionally unattached until a payment provider (Stripe, LemonSqueezy, Polar, etc.) is chosen.
 */
export interface PaymentAdapter {
  readonly providerName: string | null;
  readonly isConfigured: boolean;
  createCheckoutSession(req: CheckoutRequest): Promise<CheckoutResponse>;
}

class UnconfiguredPaymentAdapter implements PaymentAdapter {
  readonly providerName = null;
  readonly isConfigured = false;

  async createCheckoutSession(req: CheckoutRequest): Promise<CheckoutResponse> {
    void req;
    return {
      status: "unconfigured",
      message:
        "No payment gateway is attached yet. You can preview the full flow using Demo Mode simulation below!",
    };
  }
}

export const paymentAdapter: PaymentAdapter = new UnconfiguredPaymentAdapter();
