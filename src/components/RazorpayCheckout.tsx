import type { ComponentType } from 'react';
import { Linking, Modal, StyleSheet, View } from 'react-native';
import { WebView as RNWebView, type WebViewProps } from 'react-native-webview';

import { RAZORPAY_SCRIPT, type RazorpayCheckoutProps, type RazorpayOptions } from '@/components/razorpayTypes';

/** The package's class typing collapses its props to `never`; this alias types it correctly. */
const WebView = RNWebView as unknown as ComponentType<WebViewProps>;

/** A page that loads Razorpay's checkout.js, opens it and posts the outcome back to the app. */
function checkoutPage(options: RazorpayOptions) {
  return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>html,body{margin:0;height:100%;background:transparent}</style>
</head><body>
<script>
  function post(m){ window.ReactNativeWebView.postMessage(JSON.stringify(m)); }
  function start(){
    if (!window.Razorpay) { post({ type: 'error', message: 'Could not load Razorpay. Check your internet connection.' }); return; }
    var opts = ${JSON.stringify(options).replace(/</g, '\u003c')};
    opts.handler = function (r) { post({ type: 'success', response: r }); };
    opts.modal = { ondismiss: function () { post({ type: 'dismiss' }); } };
    var rzp = new Razorpay(opts);
    rzp.on('payment.failed', function (r) {
      post({ type: 'failed', error: { code: r.error && r.error.code, description: r.error && r.error.description } });
    });
    rzp.open();
  }
</script>
<script src="${RAZORPAY_SCRIPT}" onload="start()" onerror="start()"></script>
</body></html>`;
}

/**
 * iOS / Android: Razorpay Checkout (the same checkout.js as the web) in a
 * full-screen WebView. UPI / bank app links open the installed app.
 * The web build uses RazorpayCheckout.web.tsx.
 */
export function RazorpayCheckout({ options, onSuccess, onDismiss, onFailed, onError }: RazorpayCheckoutProps) {
  if (!options) return null;

  const onMessage = (data: string) => {
    let msg: { type?: string; response?: never; error?: { code?: string; description?: string }; message?: string };
    try {
      msg = JSON.parse(data);
    } catch {
      return;
    }
    if (msg.type === 'success' && msg.response) onSuccess(msg.response);
    else if (msg.type === 'dismiss') onDismiss();
    else if (msg.type === 'failed') onFailed(msg.error ?? {});
    else if (msg.type === 'error') onError(msg.message || 'Could not open Razorpay.');
  };

  return (
    <Modal visible animationType="slide" onRequestClose={onDismiss} statusBarTranslucent>
      <View style={styles.page}>
        <WebView
          originWhitelist={['*']}
          source={{ html: checkoutPage(options), baseUrl: 'https://api.razorpay.com' }}
          onMessage={(e) => onMessage(e.nativeEvent.data)}
          javaScriptEnabled
          domStorageEnabled
          setSupportMultipleWindows={false}
          onShouldStartLoadWithRequest={(req) => {
            // upi://, intent://, tez://, phonepe:// … → hand over to the payment app.
            if (/^(https?|about|data|blob):/i.test(req.url)) return true;
            Linking.openURL(req.url).catch(() => {});
            return false;
          }}
          onError={() => onError('Could not open Razorpay. Check your internet connection.')}
          style={styles.web}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#fff' },
  web: { flex: 1, backgroundColor: 'transparent' },
});
