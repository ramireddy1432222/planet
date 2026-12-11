import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Text, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { SmallButton } from '@/components/SmallButton';
import { HEADING, ICONS } from '@/features/admin/departments/departmentShared';
import { styles } from '@/features/admin/routines/routinesStyles';

/** Page title with the total, and the Download Template / Upload / Add buttons. */
export function RoutinesHeader({
  total,
  isMobile,
  uploading,
  onDownloadTemplate,
  onUpload,
  onAdd,
}: {
  total: number;
  isMobile: boolean;
  uploading: boolean;
  onDownloadTemplate: () => void;
  onUpload: () => void;
  onAdd: () => void;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerTitle}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.navigate('/admin-dashboard'))}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={({ pressed }) => [styles.backIcon, pressed && styles.backIconPressed]}>
          <SymbolView name={ICONS.back} size={18} tintColor={HEADING} />
        </Pressable>
        <Text style={styles.pageTitle} maxFontSizeMultiplier={1.3} accessibilityRole="header">
          Routines / Standard Operations
        </Text>
        <View style={styles.totalChip}>
          <Text style={styles.totalChipText} maxFontSizeMultiplier={1.3}>
            {total} total
          </Text>
        </View>
      </View>
      {/* Phones: one row — Download Template, Upload, then Add — sized to fit. */}
      <View style={[styles.headerActions, isMobile && styles.headerActionsMobile]}>
        <SmallButton
          icon={ICONS.download}
          label="Download Template"
          onPress={onDownloadTemplate}
          header
          compact={isMobile}
        />
        <SmallButton
          icon={ICONS.upload}
          label={uploading ? 'Uploading…' : 'Upload'}
          onPress={onUpload}
          disabled={uploading}
          header
          compact={isMobile}
        />
        <Pressable
          onPress={onAdd}
          accessibilityRole="button"
          style={({ pressed }) => [styles.addButton, isMobile && styles.addButtonCompact, pressed && styles.addButtonPressed]}>
          <SymbolView name={ICONS.add} size={20} tintColor="#fff" />
          <Text style={styles.addButtonText} maxFontSizeMultiplier={1.3}>
            Add
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
