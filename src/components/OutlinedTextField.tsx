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
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

/** MUI's default theme colours for an outlined TextField. */
const BORDER = 'rgba(0, 0, 0, 0.23)';
const FOCUS = '#1976d2';
const LABEL = 'rgba(0, 0, 0, 0.6)';
const TEXT = 'rgba(0, 0, 0, 0.87)';

const HEIGHT = 56;
const LABEL_LINE = 24;
const LABEL_TOP = (HEIGHT - LABEL_LINE) / 2;

export type OutlinedTextFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
  /** Background behind the floating label; match the surface the field sits on. */
  surfaceColor?: string;
  containerStyle?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputInstance>;
};

/**
 * A text field that looks and behaves like MUI's outlined TextField: the label
 * sits inside the box and floats onto the border when focused or filled.
 */
export function OutlinedTextField({
  label,
  startAdornment,
  endAdornment,
  surfaceColor = '#fff',
  containerStyle,
  value,
  placeholder,
  onFocus,
  onBlur,
  ref,
  ...inputProps
}: OutlinedTextFieldProps) {
  const [focused, setFocused] = useState(false);
  // MUI keeps the label floated whenever there is a start adornment.
  const floated = focused || Boolean(value) || Boolean(startAdornment);

  const progress = useSharedValue(floated ? 1 : 0);
  useEffect(() => {
    progress.value = withTiming(floated ? 1 : 0, { duration: 150 });
  }, [floated, progress]);

  const labelStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(progress.value, [0, 1], [0, -(LABEL_TOP + LABEL_LINE / 2)]) },
      { scale: interpolate(progress.value, [0, 1], [1, 0.75]) },
    ],
  }));

  return (
    <View
      style={[
        styles.field,
        { borderColor: focused ? FOCUS : BORDER },
        focused && styles.focusRing,
        containerStyle,
      ]}>
      {startAdornment ? <View style={styles.start}>{startAdornment}</View> : null}
      <TextInput
        {...inputProps}
        ref={ref}
        value={value}
        placeholder={focused ? placeholder : undefined}
        placeholderTextColor="rgba(0,0,0,0.42)"
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        accessibilityLabel={inputProps.accessibilityLabel ?? label}
        selectionColor={FOCUS}
        maxFontSizeMultiplier={1.4}
        style={styles.input}
      />
      {endAdornment ? <View style={styles.end}>{endAdornment}</View> : null}

      <Animated.Text
        pointerEvents="none"
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}
        style={[
          styles.label,
          { color: focused ? FOCUS : LABEL, backgroundColor: floated ? surfaceColor : 'transparent' },
          labelStyle,
        ]}>
        {label}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: HEIGHT,
    borderWidth: 1,
    borderRadius: 4,
    paddingHorizontal: 14,
  },
  focusRing: {
    outlineWidth: 1,
    outlineStyle: 'solid',
    outlineColor: FOCUS,
  },
  start: {
    marginRight: 8,
  },
  end: {
    marginLeft: 8,
    marginRight: -6,
  },
  input: {
    flex: 1,
    minHeight: HEIGHT - 2,
    fontSize: 16,
    color: TEXT,
    paddingVertical: Platform.OS === 'ios' ? 16 : 12,
    includeFontPadding: false,
  },
  label: {
    position: 'absolute',
    left: 10,
    top: LABEL_TOP - 1,
    maxWidth: '85%',
    paddingHorizontal: 4,
    fontSize: 16,
    lineHeight: LABEL_LINE,
    transformOrigin: 'left center',
  },
});
