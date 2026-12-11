import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  ADMIN_MODULES,
  BOTTOM_NAV_VISIBLE,
  BP_BORDER,
  BP_HEADING,
  BP_PRIMARY,
  moduleMeta,
} from '@/features/admin/adminModules';

import { Pressable } from '@/components/Pressable';

type AdminBottomNavProps = {
  currentPage: string;
  onNav: (page: string) => void;
};

/** Phone bottom navigation: Home, the first modules, and "More" for the rest (the web's MobileBottomNav). */
export function AdminBottomNav({ currentPage, onNav }: AdminBottomNavProps) {
  const insets = useSafeAreaInsets();
  const [moreOpen, setMoreOpen] = useState(false);

  const modules = ADMIN_MODULES.map((m, i) => ({ module: m, meta: moduleMeta(m, i) }));
  const visible = modules.slice(0, BOTTOM_NAV_VISIBLE);
  const hidden = modules.slice(BOTTOM_NAV_VISIBLE);
  const moreActive = hidden.some(({ meta }) => meta.key === currentPage);

  const go = (key: string) => {
    setMoreOpen(false);
    onNav(key);
  };

  return (
    <>
      <View style={[styles.bar, { paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right }]}>
        <BottomNavTab
          icon={{ ios: 'house.fill', android: 'home', web: 'home' }}
          label="Home"
          active={currentPage === ''}
          accent={BP_PRIMARY}
          onPress={() => go('')}
        />
        {visible.map(({ module, meta }) => (
          <BottomNavTab
            key={module._id}
            icon={meta.icon}
            label={meta.navLabel}
            active={currentPage === meta.key}
            accent={meta.accent}
            onPress={() => go(meta.key)}
          />
        ))}
        {hidden.length > 0 ? (
          <BottomNavTab
            icon={{ ios: 'square.grid.2x2', android: 'grid_view', web: 'grid_view' }}
            label="More"
            active={moreActive || moreOpen}
            accent={BP_PRIMARY}
            onPress={() => setMoreOpen(true)}
          />
        ) : null}
      </View>

      {/* "More" bottom sheet */}
      <Modal visible={moreOpen} transparent animationType="slide" onRequestClose={() => setMoreOpen(false)} statusBarTranslucent>
        <Pressable style={styles.backdrop} onPress={() => setMoreOpen(false)} accessibilityLabel="Close" />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 24 }]}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>More</Text>
          <View style={styles.sheetGrid}>
            {hidden.map(({ module, meta }) => {
              const active = currentPage === meta.key;
              return (
                <Pressable
                  key={module._id}
                  onPress={() => go(meta.key)}
                  style={[
                    styles.sheetItem,
                    {
                      backgroundColor: active ? `${meta.accent}15` : '#f8fafc',
                      borderColor: active ? `${meta.accent}50` : 'transparent',
                    },
                  ]}>
                  <View style={[styles.sheetIcon, { backgroundColor: meta.accent }]}>
                    <SymbolView name={meta.icon} size={22} tintColor="#fff" />
                  </View>
                  <Text style={styles.sheetLabel}>{module.moduleName}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </Modal>
    </>
  );
}

function BottomNavTab({
  icon,
  label,
  active,
  accent,
  onPress,
}: {
  icon: SymbolViewProps['name'];
  label: string;
  active: boolean;
  accent: string;
  onPress: () => void;
}) {
  const color = active ? accent : '#94a3b8';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      style={styles.tab}>
      <View style={[styles.tabIcon, active && { backgroundColor: `${accent}18` }]}>
        <SymbolView name={icon} size={19} tintColor={color} />
      </View>
      <Text
        style={[styles.tabLabel, { color, fontWeight: active ? '700' : '500' }]}
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: BP_BORDER,
  },
  tab: {
    flex: 1,
    minWidth: 0,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    gap: 2,
  },
  tabIcon: {
    width: 34,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 9.3,
    lineHeight: 11,
    textAlign: 'center',
    paddingHorizontal: 2,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#e2e8f0',
    alignSelf: 'center',
    marginBottom: 20,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: BP_HEADING,
    marginBottom: 16,
  },
  sheetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  sheetItem: {
    width: '22%',
    flexGrow: 1,
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  sheetIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetLabel: {
    fontSize: 10.7,
    fontWeight: '600',
    color: '#334155',
    textAlign: 'center',
    lineHeight: 13,
  },
});
