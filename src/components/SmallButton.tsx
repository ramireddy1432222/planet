import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { StyleSheet, Text } from 'react-native';

import { Pressable } from '@/components/Pressable';

type IconName = SymbolViewProps['name'];

/** MUI `Button variant="outlined" size="small"`. */
export function SmallButton({
  icon,
  label,
  onPress,
  color = '#1976d2',
  disabled,
  header,
  compact,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: string;
  disabled?: boolean;
  header?: boolean;
  /** Tighter padding and text that shrinks to fit, so a row of buttons fits on a phone. */
  compact?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      hitSlop={4}
      style={({ pressed }) => [
        styles.smallButton,
        { borderColor: disabled ? 'rgba(0,0,0,0.12)' : `${color}80` },
        header && styles.smallButtonHeader,
        compact && styles.compact,
        pressed && { backgroundColor: `${color}0A` },
      ]}>
      <SymbolView name={icon} size={compact ? 16 : header ? 18 : 15} tintColor={disabled ? 'rgba(0,0,0,0.26)' : color} />
      <Text
        style={[
          styles.smallButtonText,
          { color: disabled ? 'rgba(0,0,0,0.26)' : color },
          header && styles.smallButtonHeaderText,
          compact && styles.compactText,
        ]}
        numberOfLines={compact ? 1 : undefined}
        adjustsFontSizeToFit={compact}
        minimumFontScale={0.8}
        maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  smallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 32,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderRadius: 6,
    backgroundColor: '#fff',
  },
  smallButtonHeader: {
    minHeight: 36,
    borderRadius: 8,
  },
  smallButtonText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  smallButtonHeaderText: {
    fontSize: 13,
    fontWeight: '500',
  },
  compact: {
    flexShrink: 1,
    gap: 4,
    paddingHorizontal: 8,
  },
  compactText: {
    flexShrink: 1,
    fontSize: 12.5,
  },
});
