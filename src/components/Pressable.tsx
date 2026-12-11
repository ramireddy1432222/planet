import { useState, type ComponentProps } from 'react';
import { Pressable as RNPressable, type GestureResponderEvent, type MouseEvent } from 'react-native';

type RNPressableProps = ComponentProps<typeof RNPressable>;

/**
 * React Native's Pressable, made safe for NativeWind.
 *
 * NativeWind 4 runs every `style` through its own style system, and that
 * system drops a style written as a function — `style={({ pressed }) => …}` —
 * so buttons lose their colours. This version works out the pressed / hovered
 * style itself and hands NativeWind a plain style, so existing buttons look and
 * behave exactly as before, and `className` still works on it.
 *
 * Use it everywhere instead of importing Pressable from 'react-native'.
 */
export function Pressable({ style, onPressIn, onPressOut, onHoverIn, onHoverOut, ...rest }: RNPressableProps) {
  const [pressed, setPressed] = useState(false);
  const [hovered, setHovered] = useState(false);

  if (typeof style !== 'function') {
    return (
      <RNPressable
        {...rest}
        style={style}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onHoverIn={onHoverIn}
        onHoverOut={onHoverOut}
      />
    );
  }

  return (
    <RNPressable
      {...rest}
      style={style({ pressed, hovered })}
      onPressIn={(e: GestureResponderEvent) => {
        setPressed(true);
        onPressIn?.(e);
      }}
      onPressOut={(e: GestureResponderEvent) => {
        setPressed(false);
        onPressOut?.(e);
      }}
      onHoverIn={(e: MouseEvent) => {
        setHovered(true);
        onHoverIn?.(e);
      }}
      onHoverOut={(e: MouseEvent) => {
        setHovered(false);
        onHoverOut?.(e);
      }}
    />
  );
}
