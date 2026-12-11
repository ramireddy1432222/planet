import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { Pressable } from '@/components/Pressable';
import { useWallet } from '@/context/WalletContext';
import { COIN_RATE_LABEL, fmtCoins, fmtINR } from '@/utils/coins';

const BP_PRIMARY = '#185FA5';
const BP_ACCENT = '#378ADD';
const BP_BORDER = '#e2e8f0';

/**
 * Balance pill in the admin top bar — the always-visible "Top up" entry point.
 * Renders nothing outside the wallet provider.
 */
export default function WalletBadge({ compact = false }: { compact?: boolean }) {
  const wallet = useWallet();
  if (!wallet) return null;

  const { balance, loading, openTopUp } = wallet;
  const low = !loading && balance <= 0;

  // The web shows this as a hover tooltip; on a phone it is read out by screen readers.
  const hint = low
    ? `Your wallet is empty — add coins (${COIN_RATE_LABEL})`
    : `Wallet balance · ${fmtINR(balance)} · ${COIN_RATE_LABEL} · tap to top up`;

  return (
    <Pressable
      onPress={openTopUp}
      accessibilityRole="button"
      accessibilityLabel={loading ? 'Wallet balance loading' : fmtCoins(balance)}
      accessibilityHint={hint}
      style={({ pressed }) => [
        styles.badge,
        { paddingHorizontal: compact ? 7 : 10 },
        low ? styles.badgeLow : styles.badgeNormal,
        pressed && styles.badgePressed,
      ]}>
      <SymbolView
        name={{ ios: 'wallet.pass.fill', android: 'account_balance_wallet', web: 'account_balance_wallet' }}
        size={17}
        tintColor={low ? '#d97706' : BP_PRIMARY}
      />

      {loading ? (
        <TextSkeleton />
      ) : (
        <Text style={[styles.amount, { color: low ? '#b45309' : BP_PRIMARY }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {fmtCoins(balance)}
        </Text>
      )}

      {!compact ? (
        <View style={styles.topUp}>
          <SymbolView name={{ ios: 'plus', android: 'add', web: 'add' }} size={13} tintColor={BP_PRIMARY} />
          <Text style={styles.topUpText} numberOfLines={1} maxFontSizeMultiplier={1.3}>
            Top up
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

/** MUI Skeleton variant="text": a soft grey bar that pulses. */
function TextSkeleton() {
  const opacity = useSharedValue(1);
  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.4, { duration: 750 }), -1, true);
  }, [opacity]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[styles.skeleton, style]} />;
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 32,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1.5,
    flexShrink: 0,
  },
  badgeNormal: {
    borderColor: BP_BORDER,
    backgroundColor: '#F1F7FE',
  },
  badgeLow: {
    borderColor: '#fbbf24',
    backgroundColor: '#fffbeb',
  },
  badgePressed: {
    borderColor: BP_ACCENT,
    backgroundColor: '#E6F1FB',
  },
  amount: {
    fontSize: 12.8,
    fontWeight: '800',
    lineHeight: 16,
  },
  topUp: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
    paddingLeft: 6,
    marginLeft: 1,
    borderLeftWidth: 1,
    borderLeftColor: BP_BORDER,
  },
  topUpText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: BP_PRIMARY,
  },
  skeleton: {
    width: 40,
    height: 10,
    borderRadius: 4,
    backgroundColor: 'rgba(0,0,0,0.11)',
  },
});
