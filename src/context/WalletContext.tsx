import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Alert } from 'react-native';

import api, { isApiConfigured } from '@/services/api';

/**
 * Balance shown while the server address (EXPO_PUBLIC_API_URL) is not set, so
 * the badge can be seen without a backend (the value on the web screenshot).
 */
const OFFLINE_BALANCE = 740.33;

/**
 * Where the balance is read from once a backend is set. The web's
 * WalletContext was not shared, so this path is an assumption — change it to
 * the real endpoint.
 */
const WALLET_BALANCE_PATH = '/wallet/balance';

export type WalletState = {
  balance: number;
  loading: boolean;
  refresh: () => Promise<void>;
  openTopUp: () => void;
};

const WalletContext = createContext<WalletState | null>(null);

/** One wallet shared by everything inside the admin panel, top bar included. */
export function WalletProvider({ children }: { children: ReactNode }) {
  const [balance, setBalance] = useState(isApiConfigured ? 0 : OFFLINE_BALANCE);
  const [loading, setLoading] = useState(isApiConfigured);

  const refresh = useCallback(async () => {
    if (!isApiConfigured) return;
    setLoading(true);
    try {
      const res = await api.get<{ balance?: number; data?: { balance?: number } }>(WALLET_BALANCE_PATH);
      setBalance(Number(res.data?.balance ?? res.data?.data?.balance ?? 0));
    } catch {
      // Keep the last known balance.
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // The web opens its TopUpDialog here; that dialog is not in the mobile app yet.
  const openTopUp = useCallback(() => {
    Alert.alert('Top up', 'Adding coins is not available in the mobile app yet.');
  }, []);

  const value = useMemo(() => ({ balance, loading, refresh, openTopUp }), [balance, loading, refresh, openTopUp]);
  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

/** The wallet, or null outside a WalletProvider. */
export function useWallet() {
  return useContext(WalletContext);
}
