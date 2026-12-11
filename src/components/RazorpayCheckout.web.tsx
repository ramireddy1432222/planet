import { useEffect, useRef } from 'react';

import { RAZORPAY_SCRIPT, type RazorpayCheckoutProps } from '@/components/razorpayTypes';

type RazorpayInstance = {
  open: () => void;
  on: (event: string, cb: (r: { error?: { code?: string; description?: string } }) => void) => void;
};
type RazorpayCtor = new (options: Record<string, unknown>) => RazorpayInstance;

let scriptPromise: Promise<void> | null = null;
/** Adds checkout.js to the page once, as the web's useEffect does. */
function loadScript() {
  const w = window as unknown as { Razorpay?: RazorpayCtor };
  if (w.Razorpay) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = RAZORPAY_SCRIPT;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = null;
      s.remove();
      reject(new Error('Could not load Razorpay. Check your internet connection.'));
    };
    document.body.appendChild(s);
  });
  return scriptPromise;
}

/** Web: the real Razorpay Checkout overlay, exactly like the web app. */
export function RazorpayCheckout({ options, onSuccess, onDismiss, onFailed, onError }: RazorpayCheckoutProps) {
  const handlers = useRef({ onSuccess, onDismiss, onFailed, onError });
  handlers.current = { onSuccess, onDismiss, onFailed, onError };

  useEffect(() => {
    loadScript().catch(() => {});
  }, []);

  useEffect(() => {
    if (!options) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled) return;
        const Razorpay = (window as unknown as { Razorpay: RazorpayCtor }).Razorpay;
        const rzp = new Razorpay({
          ...options,
          handler: (r: Parameters<RazorpayCheckoutProps['onSuccess']>[0]) => handlers.current.onSuccess(r),
          modal: { ondismiss: () => handlers.current.onDismiss() },
        });
        rzp.on('payment.failed', (r) => handlers.current.onFailed(r.error ?? {}));
        rzp.open();
      })
      .catch((e: Error) => handlers.current.onError(e.message));
    return () => {
      cancelled = true;
    };
  }, [options]);

  return null;
}
