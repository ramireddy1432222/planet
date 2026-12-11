import { Slot, router, usePathname, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import ReferralDialog from '@/components/ReferralDialog';
import { WalletProvider } from '@/context/WalletContext';
import { AdminBottomNav } from '@/features/admin/AdminBottomNav';
import { AdminTopBar } from '@/features/admin/AdminTopBar';
import { BP_PAGE_BG, MOBILE_MAX_WIDTH, activeLabelFor } from '@/features/admin/adminModules';

const BASE_PATH = '/admin-dashboard';

/** Admin panel shell: top bar, the current page, and the phone bottom navigation. */
export default function AdminDashboardLayout() {
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const isMobile = width <= MOBILE_MAX_WIDTH;
  const [referralOpen, setReferralOpen] = useState(false);

  const currentPage = pathname.replace(BASE_PATH, '').split('/').filter(Boolean)[0] ?? '';
  const isHome = currentPage === '';

  const handleNav = (page: string) => router.navigate((page ? `${BASE_PATH}/${page}` : BASE_PATH) as Href);

  return (
    // Everything under the admin panel — top bar included — shares one wallet.
    <WalletProvider>
      <View style={styles.root}>
        <AdminTopBar
          isMobile={isMobile}
          isHome={isHome}
          activeLabel={activeLabelFor(currentPage)}
          onNavigate={handleNav}
          onOpenSettings={() => router.push('/settings' as Href)}
          helpActive={currentPage === 'help-support'}
          onOpenHelp={() => handleNav('help-support')}
          onOpenReferral={() => setReferralOpen(true)}
          // The login page is not built yet, so Logout returns to Register (where the app starts).
          onLogout={() => router.replace('/register')}
        />
        <View style={styles.content}>
          <Slot />
        </View>
        {isMobile ? <AdminBottomNav currentPage={currentPage} onNav={handleNav} /> : null}

        <ReferralDialog
          open={referralOpen}
          onClose={() => setReferralOpen(false)}
          onViewRewards={() => {
            setReferralOpen(false);
            handleNav('referral-rewards');
          }}
        />
      </View>
    </WalletProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BP_PAGE_BG,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
});
