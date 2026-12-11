import { LinearGradient } from 'expo-linear-gradient';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { StatusBar } from 'expo-status-bar';
import { useState, type ReactNode } from 'react';
import { Image, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BP_BORDER,
  BP_NAVY,
  BP_PRIMARY,
  BP_TOP_GRADIENT,
  BP_TOP_GRADIENT_STOPS,
} from '@/features/admin/adminModules';
import { Pressable } from '@/components/Pressable';
import WalletBadge from '@/components/wallet/WalletBadge';
import { AdminNotificationBell } from '@/features/admin/AdminNotificationBell';
import { useAdminSession, type AdminOrganization } from '@/features/admin/useAdminSession';

type AdminTopBarProps = {
  isMobile: boolean;
  isHome: boolean;
  activeLabel: string;
  onNavigate: (page: string) => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onOpenReferral: () => void;
  onLogout: () => void;
  helpActive?: boolean;
};

/**
 * The admin panel's top bar, ported from the web AdminDashboard. On phones the
 * page title and icon buttons sit on the first row and the selectors scroll on a
 * second row, so every control stays visible on narrow screens.
 */
export function AdminTopBar({
  isMobile,
  isHome,
  activeLabel,
  onNavigate,
  onOpenReferral,
  onOpenSettings,
  onOpenHelp,
  onLogout,
  helpActive = false,
}: AdminTopBarProps) {
  const insets = useSafeAreaInsets();
  const session = useAdminSession();
  const [barHeight, setBarHeight] = useState(0);
  const [orgMenuOpen, setOrgMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [deptMenuOpen, setDeptMenuOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState(ALL_DEPARTMENTS);

  const displayName = session.userName.trim() || 'Admin';
  const avatarLetter = displayName.charAt(0).toUpperCase();
  const orgName = session.currentOrg?.orgName || session.currentOrg?.name || '';

  const referButton = (
    <NavIconButton
      icon={{ ios: 'gift', android: 'card_giftcard', web: 'card_giftcard' }}
      label="Refer & Earn"
      showText
      onPress={onOpenReferral}
    />
  );

  const selectors = (
    <>
      <DepartmentSwitcher label={selectedDept} onPress={() => setDeptMenuOpen(true)} />
      <Pressable
        onPress={() => setOrgMenuOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`Organization: ${orgName || 'Organization'}`}
        style={({ pressed }) => [styles.orgSelector, pressed && styles.orgPressed]}>
        <Text
          style={[styles.orgText, { maxWidth: 160 }]}
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}>
          {orgName || 'Organization'}
        </Text>
        <Icon name={{ ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' }} size={16} color={BP_PRIMARY} />
      </Pressable>
      {/* The web hides "Top up" on phones (compact); here it stays visible on every screen. */}
      <WalletBadge />
      {/* On phones Refer & Earn sits with the selectors so the first row stays uncrowded. */}
      {isMobile ? referButton : null}
    </>
  );

  const actions = (
    <>
      {!isMobile ? referButton : null}
      <NavIconButton
        icon={{ ios: 'questionmark.circle', android: 'help', web: 'help' }}
        label="Help & Support"
        active={helpActive}
        onPress={onOpenHelp}
      />
      <NavIconButton
        icon={{ ios: 'gearshape', android: 'settings', web: 'settings' }}
        label="Settings"
        onPress={onOpenSettings}
      />
      <AdminNotificationBell />
      <Pressable
        onPress={() => setAccountMenuOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="Account"
        hitSlop={10}
        style={styles.avatarButton}>
        <View style={styles.avatar}>
          {session.profileImage ? (
            <Image source={{ uri: session.profileImage }} style={StyleSheet.absoluteFill} />
          ) : (
            <Text style={styles.avatarText} maxFontSizeMultiplier={1.2}>
              {avatarLetter}
            </Text>
          )}
        </View>
      </Pressable>
    </>
  );

  return (
    <>
      <LinearGradient
        colors={BP_TOP_GRADIENT}
        locations={BP_TOP_GRADIENT_STOPS}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        onLayout={(e) => setBarHeight(e.nativeEvent.layout.height)}
        style={[
          { paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right },
        ]}>
        <StatusBar style="light" />

        {isMobile ? (
          <>
            <View style={[styles.row, styles.rowMobile]}>
              <Brand onPress={() => onNavigate('')} />
              <View style={styles.flex} />
              {actions}
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.selectorRow}>
              {selectors}
            </ScrollView>
          </>
        ) : (
          <View style={[styles.row, styles.rowDesktop]}>
            <Brand onPress={() => onNavigate('')} />

            {!isHome && activeLabel ? (
              <>
                <Text style={styles.breadcrumbSlash}>/</Text>
                <Text style={styles.breadcrumb} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                  {activeLabel}
                </Text>
                <Pressable
                  onPress={() => onNavigate('')}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.backHome, pressed && styles.backHomePressed]}>
                  <Icon name={{ ios: 'chevron.left', android: 'arrow_back_ios_new', web: 'arrow_back_ios_new' }} size={11} color="#fff" />
                  <Text style={styles.backHomeText} maxFontSizeMultiplier={1.3}>
                    Home
                  </Text>
                </Pressable>
              </>
            ) : null}

            <View style={styles.flex} />
            {selectors}
            {actions}
          </View>
        )}
      </LinearGradient>

      {/* ══════════ ORG MENU ══════════ */}
      <PopupMenu open={orgMenuOpen} onClose={() => setOrgMenuOpen(false)} top={barHeight} minWidth={220}>
        <Text style={styles.menuCaption}>Organizations</Text>
        {session.organizations.length ? (
          session.organizations.map((org: AdminOrganization) => {
            const selected = session.currentOrg?._id === org._id;
            return (
              <Pressable
                key={org._id}
                onPress={() => setOrgMenuOpen(false)}
                style={({ pressed }) => [styles.menuItem, (selected || pressed) && styles.menuItemSelected]}>
                <Text style={styles.menuItemText}>{org.orgName || org.name || org._id}</Text>
              </Pressable>
            );
          })
        ) : (
          <View style={styles.menuItem}>
            <Text style={[styles.menuItemText, styles.menuItemDisabled]}>No organizations</Text>
          </View>
        )}
      </PopupMenu>

      {/* ══════════ DEPARTMENT MENU ══════════ */}
      <PopupMenu
        open={deptMenuOpen}
        onClose={() => setDeptMenuOpen(false)}
        top={barHeight}
        minWidth={260}
        align="left">
        <Text style={styles.menuCaptionUpper} maxFontSizeMultiplier={1.3}>
          DEPARTMENT
        </Text>
        <ScrollView style={styles.menuScroll} bounces={false}>
          {DEPARTMENT_OPTIONS.map((name) => {
            const selected = name === selectedDept;
            return (
              <Pressable
                key={name}
                onPress={() => {
                  setSelectedDept(name);
                  setDeptMenuOpen(false);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                style={({ pressed }) => [styles.menuItem, styles.menuItemRow, (selected || pressed) && styles.menuItemSelected]}>
                <Text
                  style={[styles.menuItemText, styles.flex, selected && styles.menuItemTextSelected]}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.4}>
                  {name}
                </Text>
                {selected ? (
                  <Icon name={{ ios: 'checkmark', android: 'check', web: 'check' }} size={18} color={BP_PRIMARY} />
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>
      </PopupMenu>

      {/* ══════════ ACCOUNT MENU ══════════ */}
      <PopupMenu open={accountMenuOpen} onClose={() => setAccountMenuOpen(false)} top={barHeight} minWidth={200}>
        <View style={styles.menuHeader}>
          <Text style={styles.menuName}>{displayName}</Text>
        </View>
        <View style={styles.menuDivider} />
        <Pressable
          onPress={() => {
            setAccountMenuOpen(false);
            onOpenSettings();
          }}
          style={({ pressed }) => [styles.menuItem, styles.menuItemRow, pressed && styles.menuItemSelected]}>
          <Icon name={{ ios: 'gearshape.fill', android: 'settings', web: 'settings' }} size={20} color="rgba(0,0,0,0.54)" />
          <Text style={styles.menuItemText}>Settings</Text>
        </Pressable>
        <View style={styles.menuDivider} />
        <Pressable
          onPress={() => {
            setAccountMenuOpen(false);
            onLogout();
          }}
          style={({ pressed }) => [styles.menuItem, styles.menuItemRow, pressed && styles.menuItemSelected]}>
          <Icon name={{ ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' }} size={20} color="#ef4444" />
          <Text style={[styles.menuItemText, styles.logoutText]}>Logout</Text>
        </Pressable>
      </PopupMenu>
    </>
  );
}

function Brand({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel="Admin Panel home">
      {({ pressed }) => (
        <Text style={[styles.brand, pressed && styles.brandPressed]} maxFontSizeMultiplier={1.2}>
          Admin<Text style={styles.brandPanel}>Panel</Text>
        </Text>
      )}
    </Pressable>
  );
}

function Icon({ name, size, color }: { name: SymbolViewProps['name']; size: number; color: string }) {
  return <SymbolView name={name} size={size} tintColor={color} />;
}

/** Translucent square icon button from the web's nav bar. */
function NavIconButton({
  icon,
  label,
  onPress,
  active = false,
  showText = false,
}: {
  icon: SymbolViewProps['name'];
  label: string;
  onPress?: () => void;
  active?: boolean;
  showText?: boolean;
}) {
  const size = 32;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={(44 - size) / 2}
      style={({ pressed }) => [
        styles.navIconButton,
        { height: size, minWidth: size },
        showText && styles.navIconButtonWithText,
        (active || pressed) && styles.navIconButtonActive,
      ]}>
      <Icon name={icon} size={17} color="#fff" />
      {showText ? (
        <Text style={styles.navIconText} maxFontSizeMultiplier={1.3}>
          {label}
        </Text>
      ) : null}
    </Pressable>
  );
}

const ALL_DEPARTMENTS = 'All departments';

/**
 * Departments offered by the switcher, in the web's order. The server's list
 * will replace this once the backend is connected.
 */
const DEPARTMENT_OPTIONS = [
  ALL_DEPARTMENTS,
  'Corporate',
  'Sales',
  'Customer Support & Delivery',
  'Innovation',
  'Human Resources',
  'Products & Innovation',
  'Corporate Strategy & Execution',
  'Accounts',
  'Human Capital Management',
  'Support',
  'Technology and Science',
  'Managment',
  'e.g. Engineering',
  'Forest',
];

/** "All departments" selector: limits every admin page to one department. */
function DepartmentSwitcher({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Department: ${label}`}
      style={({ pressed }) => [styles.whiteChip, pressed && styles.orgPressed]}>
      <Icon name={{ ios: 'rectangle.3.group', android: 'account_tree', web: 'account_tree' }} size={16} color={BP_PRIMARY} />
      <Text style={[styles.orgText, { maxWidth: 170 }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
      <Icon name={{ ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' }} size={16} color={BP_PRIMARY} />
    </Pressable>
  );
}

/** A menu that drops down from the top bar's right edge, like MUI's Menu there. */
function PopupMenu({
  open,
  onClose,
  top,
  minWidth,
  align = 'right',
  children,
}: {
  open: boolean;
  onClose: () => void;
  top: number;
  minWidth: number;
  /** Which edge of the screen the menu hangs from. */
  align?: 'left' | 'right';
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close menu" />
      <View
        style={[
          styles.menu,
          { top: top + 4, minWidth },
          align === 'left' ? { left: insets.left + 12 } : { right: insets.right + 12 },
        ]}>
        {children}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'nowrap',
  },
  rowMobile: {
    minHeight: 52,
    paddingHorizontal: 12,
    gap: 8,
  },
  rowDesktop: {
    minHeight: 52,
    paddingHorizontal: 24,
    gap: 12,
  },
  selectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingBottom: 10,
  },
  brand: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  brandPressed: {
    opacity: 0.85,
  },
  brandPanel: {
    color: '#9cc9f5',
  },
  breadcrumbSlash: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 16,
  },
  breadcrumb: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
    flexShrink: 1,
  },
  backHome: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 8,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  backHomePressed: {
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  backHomeText: {
    color: '#fff',
    fontSize: 12.5,
    fontWeight: '600',
  },
  whiteChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    minHeight: 32,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: BP_BORDER,
    backgroundColor: '#fff',
  },
  orgSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    minHeight: 32,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: BP_BORDER,
    backgroundColor: '#fff',
  },
  orgPressed: {
    borderColor: '#378ADD',
  },
  orgText: {
    color: BP_PRIMARY,
    fontSize: 14,
    fontWeight: '600',
  },
  navIconButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  navIconButtonWithText: {
    paddingHorizontal: 8,
    gap: 4,
  },
  navIconButtonActive: {
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  navIconText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  avatarButton: {
    padding: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: BP_PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  menu: {
    position: 'absolute',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 8,
    boxShadow:
      '0px 3px 5px -1px rgba(0,0,0,0.2), 0px 6px 10px 0px rgba(0,0,0,0.14), 0px 1px 18px 0px rgba(0,0,0,0.12)',
  },
  menuCaptionUpper: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 6,
    color: 'rgba(0,0,0,0.5)',
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  menuScroll: {
    maxHeight: 420,
  },
  menuItemTextSelected: {
    color: BP_PRIMARY,
    fontWeight: '700',
  },
  menuCaption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    color: 'rgba(0,0,0,0.6)',
    fontSize: 12,
  },
  menuHeader: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  menuName: {
    color: BP_NAVY,
    fontSize: 14.7,
    fontWeight: '700',
  },
  menuDivider: {
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.12)',
    marginVertical: 8,
  },
  menuItem: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  menuItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 16,
  },
  menuItemSelected: {
    backgroundColor: 'rgba(24, 95, 165, 0.08)',
  },
  menuItemText: {
    color: 'rgba(0,0,0,0.87)',
    fontSize: 16,
  },
  menuItemDisabled: {
    opacity: 0.38,
  },
  logoutText: {
    color: '#ef4444',
  },
});
