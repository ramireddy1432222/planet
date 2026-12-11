import { ActivityIndicator, StyleSheet, Text } from 'react-native';

import { Pressable } from '@/components/Pressable';

type SaveButtonProps = {
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  label?: string;
};

/** Primary save button with a loading state. */
export default function SaveButton({ onPress, loading = false, disabled = false, label = 'Save' }: SaveButtonProps) {
  const inactive = loading || disabled;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, inactive && styles.inactive]}>
      {loading ? <ActivityIndicator size="small" color="#fff" /> : null}
      <Text style={styles.text} maxFontSizeMultiplier={1.3}>
        {loading ? 'Saving…' : label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 44,
    minWidth: 120,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: '#185FA5',
    boxShadow: '0px 3px 1px -2px rgba(0,0,0,0.2), 0px 2px 2px 0px rgba(0,0,0,0.14), 0px 1px 5px 0px rgba(0,0,0,0.12)',
  },
  pressed: {
    backgroundColor: '#124a82',
  },
  inactive: {
    opacity: 0.7,
  },
  text: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});
