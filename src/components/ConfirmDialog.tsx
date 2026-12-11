import { Modal, StyleSheet, Text, View } from 'react-native';

import { Pressable } from '@/components/Pressable';

export type ConfirmColor = 'primary' | 'success' | 'error' | 'warning';

/** MUI palette main colours for the confirm button. */
const CONFIRM_BG: Record<ConfirmColor, string> = {
  primary: '#1976d2',
  success: '#2e7d32',
  error: '#d32f2f',
  warning: '#ed6c02',
};

export type ConfirmRequest = {
  title: string;
  message: string;
  onConfirm: () => void;
  confirmLabel?: string;
  confirmColor?: ConfirmColor;
};

/** A small yes/no dialog, like the web MUI Dialog (maxWidth "xs"). */
export function ConfirmDialog({ request, onClose }: { request: ConfirmRequest | null; onClose: () => void }) {
  const color = request?.confirmColor ?? 'primary';
  return (
    <Modal visible={!!request} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close dialog">
        <Pressable style={styles.card} onPress={() => {}} accessibilityViewIsModal>
          <Text style={styles.title} maxFontSizeMultiplier={1.4} accessibilityRole="header">
            {request?.title}
          </Text>
          <Text style={styles.message} maxFontSizeMultiplier={1.4}>
            {request?.message}
          </Text>
          <View style={styles.actions}>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              style={({ pressed }) => [styles.button, pressed && styles.cancelPressed]}>
              <Text style={styles.cancelText} maxFontSizeMultiplier={1.3}>
                Cancel
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                request?.onConfirm();
                onClose();
              }}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.button,
                styles.confirm,
                { backgroundColor: CONFIRM_BG[color] },
                pressed && styles.confirmPressed,
              ]}>
              <Text style={styles.confirmText} maxFontSizeMultiplier={1.3}>
                {request?.confirmLabel ?? 'Confirm'}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  card: {
    width: '100%',
    maxWidth: 444,
    backgroundColor: '#fff',
    borderRadius: 4,
    paddingTop: 16,
    paddingBottom: 16,
    boxShadow: '0px 11px 15px -7px rgba(0,0,0,0.2), 0px 24px 38px 3px rgba(0,0,0,0.14)',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: 'rgba(0,0,0,0.87)',
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
  message: {
    fontSize: 13.5,
    color: 'rgba(0,0,0,0.6)',
    lineHeight: 20,
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    paddingHorizontal: 24,
  },
  button: {
    minHeight: 40,
    minWidth: 64,
    paddingHorizontal: 12,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelPressed: {
    backgroundColor: 'rgba(25,118,210,0.08)',
  },
  cancelText: {
    color: '#1976d2',
    fontSize: 14,
    fontWeight: '500',
  },
  confirm: {
    paddingHorizontal: 16,
  },
  confirmPressed: {
    opacity: 0.85,
  },
  confirmText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
});
