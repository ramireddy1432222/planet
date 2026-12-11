import type { ComponentType, Ref } from 'react';
import { WebView as RNWebView, type WebViewProps } from 'react-native-webview';

export type EditorFrameHandle = { injectJavaScript: (script: string) => void };

export type EditorFrameProps = {
  ref?: Ref<EditorFrameHandle>;
  /** The whole HTML page to show. */
  html: string;
  /** Called with each message the page posts. */
  onMessage: (data: string) => void;
  height: number;
  accessibilityLabel?: string;
};

/** The package's class typing (`WebView<P = undefined>`) collapses its props to `never`; this alias types it correctly. */
const WebView = RNWebView as unknown as ComponentType<WebViewProps & { ref?: Ref<EditorFrameHandle> }>;

/** iOS / Android: the editor page in a WebView. The web build uses EditorFrame.web.tsx instead. */
export function EditorFrame({ ref, html, onMessage, height, accessibilityLabel }: EditorFrameProps) {
  return (
    <WebView
      ref={ref}
      originWhitelist={['*']}
      source={{ html }}
      onMessage={(e) => onMessage(e.nativeEvent.data)}
      onShouldStartLoadWithRequest={(req) => req.url === 'about:blank' || req.url.startsWith('data:')}
      nestedScrollEnabled
      hideKeyboardAccessoryView
      keyboardDisplayRequiresUserAction={false}
      automaticallyAdjustContentInsets={false}
      accessibilityLabel={accessibilityLabel}
      style={{ height, backgroundColor: '#fff' }}
    />
  );
}
