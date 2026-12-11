import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandColors } from '@/constants/colors';

export type ToastSeverity = 'success' | 'error' | 'warning' | 'info';

/** MUI filled Alert colours. */
const SEVERITY_BG: Record<ToastSeverity, string> = {
  success: BrandColors.success,
  error: BrandColors.error,
  warning: '#ED6C02',
  info: '#0288D1',
};

export type ToastState = {
  open: boolean;
  message: string;
  severity: ToastSeverity;
};

type ToastProps = ToastState & {
  onClose: () => void;
  /** How long the toast stays visible, in milliseconds. */
  duration?: number;
};

/** A bottom-centred message, like the web Snackbar with a filled Alert. */
export function Toast({ open, message, severity, onClose, duration = 3000 }: ToastProps) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [open, message, duration, onClose]);

  if (!open) return null;

  return (
    <Animated.View
      entering={FadeInDown.duration(200)}
      exiting={FadeOutDown.duration(200)}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[
        styles.toast,
        {
          bottom: insets.bottom + 16,
          backgroundColor: SEVERITY_BG[severity],
        },
      ]}>
      <Text style={styles.text} maxFontSizeMultiplier={1.4}>
        {message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignSelf: 'center',
    maxWidth: 560,
    marginHorizontal: 'auto',
    borderRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    boxShadow:
      '0px 3px 5px -1px rgba(0,0,0,0.2), 0px 6px 10px 0px rgba(0,0,0,0.14), 0px 1px 18px 0px rgba(0,0,0,0.12)',
  },
  text: {
    color: BrandColors.white,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});
