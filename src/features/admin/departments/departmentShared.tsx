import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

/* ─── design tokens (same as the web Department page) ── */
export const BP_PRIMARY = '#185FA5';
export const BP_ACCENT = '#378ADD';
export const BP_BORDER = '#e2e8f0';
export const PAGE_BG = '#F5F4FB';
export const DEPT_ACCENT = '#1d4ed8';
export const HEADING = '#16223f';
export const MUTED = '#94a3b8';
export const BODY = '#334155';

export type DepartmentSource = 'master' | 'admin' | string;

export type Department = {
  _id: string;
  departmentName: string;
  parentDepartment?: string;
  parentDepartmentId?: string | null;
  description?: string;
  missionsGoals?: string;
  purpose?: string;
  source?: DepartmentSource;
  isAll?: boolean;
};

export type DepartmentPayload = {
  departmentName: string;
  parentDepartment: string;
  parentDepartmentId: string | null;
  description: string;
  missionsGoals: string;
  purpose: string;
};

/** Admin endpoints, as the web page uses when apiBase is "/admin". */
export const DEPT_API = {
  list: '/admin/tenant-departments',
  create: '/admin/create-department',
  update: (id: string) => `/admin/update-department/${id}`,
  remove: (id: string) => `/admin/delete-department/${id}`,
};

/** Hex colour plus a two-digit alpha suffix, as the web does with `${color}0A`. */
export const tint = (hex: string, suffix: string) => `${hex}${suffix}`;

export type IconName = SymbolViewProps['name'];

export const ICONS = {
  apartment: { ios: 'building.2.fill', android: 'apartment', web: 'apartment' },
  tree: { ios: 'point.3.connected.trianglepath.dotted', android: 'account_tree', web: 'account_tree' },
  description: { ios: 'doc.text.fill', android: 'description', web: 'description' },
  flag: { ios: 'flag.fill', android: 'flag', web: 'flag' },
  edit: { ios: 'pencil', android: 'edit', web: 'edit' },
  delete: { ios: 'trash', android: 'delete', web: 'delete' },
  download: { ios: 'arrow.down.to.line', android: 'file_download', web: 'file_download' },
  upload: { ios: 'doc.badge.arrow.up', android: 'upload_file', web: 'upload_file' },
  add: { ios: 'plus', android: 'add', web: 'add' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  back: { ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' },
  expand: { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
} satisfies Record<string, IconName>;

/** Badge: P = copied from master template, U = added by admin. */
export function SourceBadge({ source, size = 18 }: { source?: DepartmentSource; size?: number }) {
  const isMaster = source === 'master';
  return (
    <View
      accessible
      accessibilityLabel={isMaster ? 'Copied from master template' : 'Added by you'}
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          backgroundColor: isMaster ? 'rgba(124,58,237,0.12)' : 'rgba(22,163,74,0.12)',
        },
      ]}>
      <Text
        style={[styles.badgeText, { color: isMaster ? '#7c3aed' : '#16a34a' }]}
        maxFontSizeMultiplier={1.2}>
        {isMaster ? 'P' : 'U'}
      </Text>
    </View>
  );
}

/** Small "ALL" chip for the built-in All Departments group. */
export function AllChip({ large }: { large?: boolean }) {
  return (
    <View style={[styles.allChip, { height: large ? 20 : 18 }]}>
      <Text style={[styles.allChipText, { fontSize: large ? 10.5 : 10 }]} maxFontSizeMultiplier={1.2}>
        ALL
      </Text>
    </View>
  );
}

/** Detail-panel section: icon + label header, tinted background. */
export function DetailField({
  icon,
  label,
  color,
  empty,
  children,
}: {
  icon: IconName;
  label: string;
  color: string;
  empty?: string | false;
  children?: ReactNode;
}) {
  return (
    <View style={[styles.field, { backgroundColor: tint(color, '0A'), borderColor: tint(color, '20') }]}>
      <View style={styles.fieldHeader}>
        <View style={[styles.fieldIcon, { backgroundColor: tint(color, '1A') }]}>
          <SymbolView name={icon} size={14} tintColor={color} />
        </View>
        <Text style={styles.fieldLabel} maxFontSizeMultiplier={1.4}>
          {label}
        </Text>
      </View>
      {empty ? (
        <Text style={styles.fieldEmpty} maxFontSizeMultiplier={1.4}>
          {empty}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    lineHeight: 12,
  },
  allChip: {
    paddingHorizontal: 7,
    borderRadius: 999,
    justifyContent: 'center',
    backgroundColor: tint(DEPT_ACCENT, '18'),
  },
  allChipText: {
    fontWeight: '700',
    color: DEPT_ACCENT,
  },
  field: {
    marginBottom: 16,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  fieldHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  fieldIcon: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: HEADING,
  },
  fieldEmpty: {
    fontSize: 12.5,
    color: '#b7c0cc',
  },
});
