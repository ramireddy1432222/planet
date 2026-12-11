import MaskedViewBase from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState, type ComponentType, type ReactElement } from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Pressable } from '@/components/Pressable';
import { BrandColors } from '@/constants/colors';

/** Small building blocks of the Register page (RegisterScreen.tsx). */

/** masked-view's bundled types predate React 19's JSX types; the component itself is unchanged. */
const MaskedView = MaskedViewBase as unknown as ComponentType<ViewProps & { maskElement: ReactElement }>;

/** "Register to Botsplanet", with the web's moving blue gradient on "Botsplanet". */
export function Title() {
  return (
    <View style={styles.titleRow} accessibilityRole="header" accessible accessibilityLabel="Register to Botsplanet">
      <Text style={[styles.title, styles.titleDark]} maxFontSizeMultiplier={1.3}>
        Register to{' '}
      </Text>
      <GradientText text="Botsplanet" />
    </View>
  );
}

/** Same colours as the web: linear-gradient(90deg, #1e40af, #3b82f6, #1e40af). */
const SHIMMER_COLORS = [
  BrandColors.titleBlue,
  BrandColors.titleBlueLight,
  BrandColors.titleBlue,
  BrandColors.titleBlueLight,
  BrandColors.titleBlue,
] as const;

/**
 * Text filled with a looping gradient. The web uses background-size 200% and
 * moves it across the text in 3.5s; here a gradient two periods wide slides left
 * one period at a time, which gives the same seamless motion.
 */
function GradientText({ text }: { text: string }) {
  const [width, setWidth] = useState(0);
  const offset = useSharedValue(0);

  useEffect(() => {
    if (!width) return;
    offset.value = 0;
    offset.value = withRepeat(withTiming(-2 * width, { duration: 1750, easing: Easing.linear }), -1, false);
  }, [width, offset]);

  const slideStyle = useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));

  return (
    <View>
      {/* Invisible copy that gives the gradient its size. */}
      <Text
        style={[styles.title, styles.hidden]}
        maxFontSizeMultiplier={1.3}
        onLayout={(e) => setWidth(Math.ceil(e.nativeEvent.layout.width))}>
        {text}
      </Text>
      <MaskedView
        style={StyleSheet.absoluteFill}
        maskElement={
          <Text style={styles.title} maxFontSizeMultiplier={1.3}>
            {text}
          </Text>
        }>
        <Animated.View style={[{ width: width * 4 || '100%', height: '100%' }, slideStyle]}>
          <LinearGradient
            colors={SHIMMER_COLORS}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.flex}
          />
        </Animated.View>
      </MaskedView>
    </View>
  );
}

export function StepDot({ active }: { active: boolean }) {
  const progress = useSharedValue(active ? 1 : 0);
  useEffect(() => {
    progress.value = withTiming(active ? 1 : 0, { duration: 300 });
  }, [active, progress]);

  const style = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, 1], [BrandColors.dotInactive, BrandColors.dotActive]),
  }));

  return <Animated.View style={[styles.dot, style]} />;
}

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export function PrimaryButton({ label, onPress, disabled, style, textStyle }: PrimaryButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled), busy: Boolean(disabled) }}
      style={({ pressed }) => [
        styles.primaryButton,
        pressed && styles.primaryButtonPressed,
        disabled && styles.buttonDisabled,
        style,
      ]}>
      <Text style={[styles.primaryButtonText, textStyle]} maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
    </Pressable>
  );
}

export function EyeToggle({ visible, onToggle }: { visible: boolean; onToggle: () => void }) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="button"
      accessibilityLabel={visible ? 'Hide password' : 'Show password'}
      hitSlop={6}
      style={styles.eyeButton}>
      <SymbolView
        name={
          visible
            ? { ios: 'eye', android: 'visibility', web: 'visibility' }
            : { ios: 'eye.slash', android: 'visibility_off', web: 'visibility_off' }
        }
        size={20}
        tintColor={BrandColors.icon}
      />
    </Pressable>
  );
}

export function ErrorText({ message, align = 'center' }: { message: string; align?: 'center' | 'left' }) {
  return (
    <Text
      style={[styles.error, { textAlign: align, alignSelf: align === 'center' ? 'center' : 'stretch' }]}
      accessibilityLiveRegion="polite"
      maxFontSizeMultiplier={1.4}>
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  titleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 24,
    marginBottom: 12,
  },
  title: {
    fontFamily: 'Sora_800ExtraBold',
    fontSize: 24,
    letterSpacing: -0.72,
    lineHeight: 29,
    textAlign: 'center',
  },
  hidden: {
    opacity: 0,
  },
  titleDark: {
    color: BrandColors.titleDark,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  primaryButton: {
    minHeight: 40,
    borderRadius: 16,
    backgroundColor: BrandColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0px 4px 12px ${BrandColors.primaryShadow}`,
  },
  primaryButtonPressed: {
    backgroundColor: BrandColors.primaryPressed,
    boxShadow: '0px 6px 16px rgba(13, 71, 161, 0.45)',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: BrandColors.white,
    fontWeight: '600',
  },
  eyeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    color: BrandColors.error,
    fontSize: 12,
    marginTop: 8,
  },
});
