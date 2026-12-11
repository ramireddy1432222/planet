import { router, type Href } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import {
  ADMIN_MODULES,
  BP_HEADING,
  BP_MUTED,
  BP_PAGE_BG,
  MOBILE_MAX_WIDTH,
  getGreeting,
  moduleMeta,
} from '@/features/admin/adminModules';
import { Pressable } from '@/components/Pressable';
import { useAdminSession } from '@/features/admin/useAdminSession';

/** Admin home: greeting and the module grid (the web's HomeDashboard). */
export default function AdminDashboardScreen() {
  const { width } = useWindowDimensions();
  const session = useAdminSession();
  const isMobile = width <= MOBILE_MAX_WIDTH;
  // Measured width of the grid, so cards never run past the screen edge.
  const [gridWidth, setGridWidth] = useState(0);

  const userName = session.userName.trim();
  const orgName = session.currentOrg?.orgName || session.currentOrg?.name || '';

  // Content padding: 12px on phones, 16px on small tablets, 24px on wider screens (as the web).
  const paddingX = width < 600 ? 12 : width < 900 ? 16 : 24;
  const columns = isMobile ? 2 : 4;
  const gap = isMobile ? 12 : 20;
  const available = gridWidth || width - paddingX * 2;
  const cardWidth = Math.floor((available - gap * (columns - 1)) / columns);

  const navigate = (key: string) => router.navigate(`/admin-dashboard/${key}` as Href);

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{
        paddingHorizontal: paddingX,
        paddingVertical: width < 900 ? 16 : 24,
      }}>
      {/* Greeting banner */}
      <View style={styles.greeting}>
        <Text
          style={[styles.greetingTitle, { fontSize: isMobile ? 16 : 18 }]}
          maxFontSizeMultiplier={1.3}
          accessibilityRole="header">
          {getGreeting()}
          {userName ? `, ${userName}` : ''}
        </Text>
        <Text style={[styles.greetingSub, { fontSize: isMobile ? 12 : 13 }]} maxFontSizeMultiplier={1.4}>
          Here's your admin panel — {orgName || 'select a section below to get started'}.
        </Text>
      </View>

      <View style={[styles.grid, { gap }]} onLayout={(e) => setGridWidth(e.nativeEvent.layout.width)}>
        {ADMIN_MODULES.map((module, index) => {
          const meta = moduleMeta(module, index);
          return (
            <AdminWidget
              key={module._id}
              label={meta.label}
              icon={meta.icon}
              accent={meta.accent}
              desc={meta.desc}
              compact={isMobile}
              width={cardWidth}
              onPress={() => navigate(meta.key)}
            />
          );
        })}
      </View>
    </ScrollView>
  );
}

type AdminWidgetProps = {
  label: string;
  icon: SymbolViewProps['name'];
  accent: string;
  desc: string;
  compact: boolean;
  width: number;
  onPress: () => void;
};

/* ─── Widget tile (same as the web AdminWidget) ───────────────── */
function AdminWidget({ label, icon, accent, desc, compact, width, onPress }: AdminWidgetProps) {
  const iconBox = compact ? 40 : 52;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}. ${desc}`}
      style={({ pressed }) => [
        styles.card,
        {
          width,
          minHeight: compact ? 140 : 180,
          padding: compact ? 16 : 24,
        },
        pressed && {
          borderColor: `${accent}99`,
          boxShadow: `0px 12px 32px ${accent}26`,
          transform: [{ translateY: -3 }],
        },
      ]}>
      <View style={[styles.circle, { backgroundColor: accent }]} />

      <View style={[styles.iconBox, { width: iconBox, height: iconBox, backgroundColor: accent }]}>
        <SymbolView name={icon} size={compact ? 20 : 26} tintColor="#fff" />
      </View>

      <View>
        <Text style={[styles.label, { fontSize: compact ? 14 : 17 }]} maxFontSizeMultiplier={1.3}>
          {label}
        </Text>
        <Text
          style={[styles.desc, { fontSize: compact ? 11 : 13, lineHeight: (compact ? 11 : 13) * 1.4 }]}
          numberOfLines={2}
          maxFontSizeMultiplier={1.4}>
          {desc}
        </Text>
      </View>

      <View style={styles.openRow}>
        <Text style={[styles.openText, { fontSize: compact ? 11 : 13, color: accent }]} maxFontSizeMultiplier={1.3}>
          Open
        </Text>
        <SymbolView
          name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
          size={compact ? 13 : 16}
          tintColor={accent}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: BP_PAGE_BG,
  },
  greeting: {
    marginBottom: 20,
  },
  greetingTitle: {
    color: BP_HEADING,
    fontWeight: '700',
    lineHeight: 22,
  },
  greetingSub: {
    color: BP_MUTED,
    marginTop: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  card: {
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(0,0,0,0.12)',
    overflow: 'hidden',
    boxShadow:
      '0px 2px 1px -1px rgba(0,0,0,0.2), 0px 1px 1px 0px rgba(0,0,0,0.14), 0px 1px 3px 0px rgba(0,0,0,0.12)',
  },
  circle: {
    position: 'absolute',
    top: -24,
    right: -24,
    width: 90,
    height: 90,
    borderRadius: 45,
    opacity: 0.1,
  },
  iconBox: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: BP_HEADING,
    fontWeight: '700',
    marginBottom: 4,
  },
  desc: {
    color: 'rgba(0,0,0,0.6)',
  },
  openRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 8,
  },
  openText: {
    fontWeight: '700',
  },
});
