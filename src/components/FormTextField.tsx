import { useEffect, useState, type ReactNode, type Ref } from 'react';
import {
  Platform,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputInstance,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { BrandColors } from '@/constants/colors';

/** Matches the web form: even fields are white with a shadow, odd fields are light blue. */
export type FieldVariant = 'white' | 'blue';

const VARIANTS: Record<FieldVariant, { bg: string; border: string; shadow?: string }> = {
  white: {
    bg: BrandColors.fieldWhiteBg,
    border: BrandColors.fieldWhiteBorder,
    shadow: '0px 2px 8px rgba(0, 0, 0, 0.10)',
  },
  blue: {
    bg: BrandColors.fieldBlueBg,
    border: BrandColors.fieldBlueBorder,
  },
};

const FIELD_MIN_HEIGHT = 44;
const LABEL_LINE_HEIGHT = 20;
const LABEL_TOP = (FIELD_MIN_HEIGHT - LABEL_LINE_HEIGHT) / 2;

export type FormTextFieldProps = Omit<TextInputProps, 'style' | 'placeholder'> & {
  label: string;
  variant?: FieldVariant;
  /** Icon or button shown at the right edge of the field. */
  right?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputInstance>;
};

export function FormTextField({
  label,
  variant = 'white',
  right,
  containerStyle,
  value,
  onFocus,
  onBlur,
  ref,
  ...inputProps
}: FormTextFieldProps) {
  const [focused, setFocused] = useState(false);
  const active = focused;
  const floated = active || Boolean(value);
  const palette = VARIANTS[variant];

  const progress = useSharedValue(floated ? 1 : 0);
  useEffect(() => {
    progress.value = withTiming(floated ? 1 : 0, { duration: 160 });
  }, [floated, progress]);

  const labelStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(progress.value, [0, 1], [0, -(LABEL_TOP + LABEL_LINE_HEIGHT / 2)]) },
      { scale: interpolate(progress.value, [0, 1], [1, 0.75]) },
    ],
    backgroundColor: interpolateColor(progress.value, [0, 1], [palette.bg, BrandColors.white]),
  }));

  return (
    <View
      style={[
        styles.field,
        {
          backgroundColor: palette.bg,
          borderColor: active ? BrandColors.fieldFocusBorder : palette.border,
          boxShadow: palette.shadow,
        },
        // A 2px focus ring like the web, drawn as an outline so the layout doesn't shift.
        active && styles.focusRing,
        containerStyle,
      ]}>
      <TextInput
        {...inputProps}
        ref={ref}
        value={value}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        accessibilityLabel={inputProps.accessibilityLabel ?? label}
        placeholderTextColor={BrandColors.textSecondary}
        selectionColor={BrandColors.primary}
        maxFontSizeMultiplier={1.4}
        style={[styles.input, right ? styles.inputWithRight : null]}
      />

      <Animated.Text
        pointerEvents="none"
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}
        style={[
          styles.label,
          { color: active ? BrandColors.accent : BrandColors.textSecondary },
          labelStyle,
        ]}>
        {label}
      </Animated.Text>

      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: FIELD_MIN_HEIGHT,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
    justifyContent: 'center',
  },
  focusRing: {
    outlineWidth: 1,
    outlineStyle: 'solid',
    outlineColor: BrandColors.fieldFocusBorder,
  },
  input: {
    minHeight: FIELD_MIN_HEIGHT - 2,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 11 : 8,
    fontSize: 14,
    color: BrandColors.textPrimary,
    includeFontPadding: false,
  },
  inputWithRight: {
    paddingRight: 44,
  },
  label: {
    position: 'absolute',
    left: 10,
    top: LABEL_TOP - 1,
    maxWidth: '85%',
    paddingHorizontal: 4,
    fontSize: 14,
    lineHeight: LABEL_LINE_HEIGHT,
    transformOrigin: 'left center',
  },
  right: {
    position: 'absolute',
    right: 4,
    top: 0,
    bottom: 0,
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
