import { SymbolView } from 'expo-symbols';
import { Text, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { SmallButton } from '@/components/SmallButton';
import { ICONS } from '@/features/admin/departments/departmentShared';
import { styles } from '@/features/admin/roles/rolesStyles';

type Props = {
  total: number;
  isMobile: boolean;
  uploading: boolean;
  onDownload: () => void;
  onUpload: () => void;
  onNew: () => void;
};

/** Roles page header: title + total, Download Template, Upload and New Role. */
export function RolesHeader({ total, isMobile, uploading, onDownload, onUpload, onNew }: Props) {
  return (
    <View style={styles.header}>
      <View style={styles.headerTitle}>
        <Text style={styles.pageTitle} maxFontSizeMultiplier={1.3} accessibilityRole="header">
          Roles
        </Text>
        <View style={styles.totalChip}>
          <Text style={styles.totalChipText} maxFontSizeMultiplier={1.3}>
            {total} total
          </Text>
        </View>
      </View>
      {/* Phones: one row — Download Template, Upload, then New Role — sized to fit. */}
      <View style={[styles.headerActions, isMobile && styles.headerActionsMobile]}>
        <SmallButton icon={ICONS.download} label="Download Template" onPress={onDownload} header compact={isMobile} />
        <SmallButton
          icon={ICONS.upload}
          label={uploading ? 'Uploading…' : 'Upload'}
          onPress={onUpload}
          disabled={uploading}
          header
          compact={isMobile}
        />
        <Pressable
          onPress={onNew}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.addButton,
            isMobile && styles.addButtonCompact,
            pressed && styles.addButtonPressed,
          ]}>
          <SymbolView name={ICONS.add} size={20} tintColor="#fff" />
          <Text style={styles.addButtonText} numberOfLines={1} maxFontSizeMultiplier={1.3}>
            New Role
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
