import { SymbolView } from 'expo-symbols';
import { StyleSheet } from 'react-native';

import { Pressable } from '@/components/Pressable';

type AdminNotificationBellProps = {
  onPress?: () => void;
};

/**
 * Notifications button in the admin top bar. The web version lists org-wide
 * template versions waiting for approval; that feed is not connected in the
 * mobile app yet, so this is the button only.
 */
export function AdminNotificationBell({ onPress }: AdminNotificationBellProps) {
  const size = 32;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Notifications"
      hitSlop={(44 - size) / 2}
      style={({ pressed }) => [styles.button, { width: size, height: size }, pressed && styles.pressed]}>
      <SymbolView
        name={{ ios: 'bell', android: 'notifications', web: 'notifications' }}
        size={17}
        tintColor="#fff"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
});
