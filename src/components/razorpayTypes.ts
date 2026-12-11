/** Razorpay Checkout options without the callbacks (those become the component's props). */
export type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  theme?: { color?: string };
  prefill?: { name?: string; email?: string; contact?: string };
};

export type RazorpaySuccess = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

export type RazorpayFailure = { code?: string; description?: string };

export type RazorpayCheckoutProps = {
  /** Non-null opens Checkout with these options. */
  options: RazorpayOptions | null;
  onSuccess: (response: RazorpaySuccess) => void;
  /** The customer closed Checkout without paying. */
  onDismiss: () => void;
  /** Razorpay's payment.failed (Checkout stays open so they can retry, as on the web). */
  onFailed: (error: RazorpayFailure) => void;
  /** checkout.js could not load (offline, blocked). */
  onError: (message: string) => void;
};

export const RAZORPAY_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';
