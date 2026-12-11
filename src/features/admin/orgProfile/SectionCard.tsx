import { LinearGradient } from 'expo-linear-gradient';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { C, alpha } from '@/features/admin/orgProfile/orgProfileShared';

type SectionCardProps = {
  icon: SymbolViewProps['name'];
  title: string;
  subtitle?: string;
  accentColor: string;
  /** Tighter padding on phones. */
  compact?: boolean;
  children: ReactNode;
};

/** White card with a coloured left accent bar, icon tile, title and divider. */
export function SectionCard({ icon, title, subtitle, accentColor, compact = false, children }: SectionCardProps) {
  const px = compact ? 16 : 24;
  return (
    <View style={[styles.card, { borderLeftColor: accentColor }]}>
      <View style={[styles.header, { paddingHorizontal: px }]}>
        <LinearGradient
          colors={[alpha(accentColor, 0.12), alpha(accentColor, 0.25)]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.iconTile}>
          <SymbolView name={icon} size={24} tintColor={accentColor} />
        </LinearGradient>
        <View style={styles.headerText}>
          <Text style={styles.title} maxFontSizeMultiplier={1.3}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.subtitle} maxFontSizeMultiplier={1.4}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      <View style={[styles.divider, { marginHorizontal: px }]} />
      <View style={[styles.content, { paddingHorizontal: px }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: C.border,
    borderLeftWidth: 4,
    borderTopLeftRadius: 6,
    borderBottomLeftRadius: 6,
    borderTopRightRadius: 14,
    borderBottomRightRadius: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingTop: 20,
  },
  iconTile: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  title: {
    color: C.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 19,
  },
  subtitle: {
    color: C.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: C.border,
    marginTop: 16,
  },
  content: {
    paddingTop: 20,
    paddingBottom: 20,
  },
});
