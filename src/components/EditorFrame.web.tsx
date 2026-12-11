import { useEffect, useImperativeHandle, useRef } from 'react';

import type { EditorFrameProps } from './EditorFrame';

export type { EditorFrameHandle, EditorFrameProps } from './EditorFrame';

/** Web build: the editor page in an <iframe> (react-native-webview has no web support). */
export function EditorFrame({ ref, html, onMessage, height, accessibilityLabel }: EditorFrameProps) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const handlerRef = useRef(onMessage);

  useEffect(() => {
    handlerRef.current = onMessage;
  }, [onMessage]);

  // Same-origin srcdoc frame: scripts run in it directly.
  useImperativeHandle(ref, () => ({
    injectJavaScript: (script: string) => {
      const win = frameRef.current?.contentWindow as (Window & { eval: (code: string) => unknown }) | null | undefined;
      win?.eval(script);
    },
  }));

  // The page posts to its parent when there is no ReactNativeWebView bridge.
  useEffect(() => {
    const listener = (e: MessageEvent) => {
      if (e.source === frameRef.current?.contentWindow && typeof e.data === 'string') handlerRef.current(e.data);
    };
    window.addEventListener('message', listener);
    return () => window.removeEventListener('message', listener);
  }, []);

  return (
    <iframe
      ref={frameRef}
      srcDoc={html}
      title={accessibilityLabel ?? 'Editor'}
      style={{ display: 'block', width: '100%', height, border: 0, backgroundColor: '#fff' }}
    />
  );
}
