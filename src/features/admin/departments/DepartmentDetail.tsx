import { SymbolView } from 'expo-symbols';
import { Text, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { SmallButton } from '@/components/SmallButton';
import {
  AllChip,
  DetailField,
  ICONS,
  SourceBadge,
  type Department,
} from '@/features/admin/departments/departmentShared';
import { styles } from '@/features/admin/departments/departmentsStyles';

/** Read-only view of one department, with Edit / Delete (not for the built-in All Departments). */
export function DepartmentDetail({
  dept,
  isMobile,
  onBack,
  onEdit,
  onDelete,
}: {
  dept: Department;
  isMobile: boolean;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <View style={[styles.paper, { padding: isMobile ? 20 : 24 }]}>
      <View style={styles.detailHead}>
        <View style={styles.detailTitleRow}>
          {isMobile ? (
            <Pressable
              onPress={onBack}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Back to list"
              style={({ pressed }) => [styles.backIcon, pressed && styles.backIconPressed]}>
              <SymbolView name={ICONS.back} size={18} tintColor="rgba(0,0,0,0.54)" />
            </Pressable>
          ) : null}
          <View style={styles.detailIcon}>
            <SymbolView name={ICONS.apartment} size={20} tintColor="#fff" />
          </View>
          <View style={styles.flexShrink}>
            <View style={styles.detailNameRow}>
              <Text style={styles.detailName} maxFontSizeMultiplier={1.3}>
                {dept.departmentName}
              </Text>
              {!dept.isAll ? <SourceBadge source={dept.source} /> : null}
              {dept.isAll ? <AllChip large /> : null}
            </View>
            <Text style={styles.detailSub} maxFontSizeMultiplier={1.4}>
              {dept.isAll
                ? 'Built-in group · applies to every department'
                : dept.source === 'master'
                  ? 'Copied from the master template · editable'
                  : 'Added by you'}
            </Text>
          </View>
        </View>
        {!dept.isAll ? (
          <View style={styles.detailActions}>
            <SmallButton icon={ICONS.edit} label="Edit" onPress={onEdit} />
            <SmallButton icon={ICONS.delete} label="Delete" color="#d32f2f" onPress={onDelete} />
          </View>
        ) : null}
      </View>

      {dept.parentDepartment ? (
        <View style={styles.chipRow}>
          <View style={styles.reportsChip}>
            <SymbolView name={ICONS.tree} size={12} tintColor="#15803d" />
            <Text style={styles.reportsChipText} maxFontSizeMultiplier={1.3}>
              Reports under {dept.parentDepartment}
            </Text>
          </View>
        </View>
      ) : null}

      <View style={styles.divider} />

      <DetailField
        icon={ICONS.description}
        label="Description"
        color="#7c3aed"
        empty={!dept.description && 'No description set.'}>
        <Text style={styles.detailBody} maxFontSizeMultiplier={1.4}>
          {dept.description}
        </Text>
      </DetailField>
      <DetailField
        icon={ICONS.flag}
        label="Mission / Strategic Goals"
        color="#d97706"
        empty={!dept.missionsGoals && 'No mission or goals set.'}>
        <Text style={styles.detailBody} maxFontSizeMultiplier={1.4}>
          {dept.missionsGoals}
        </Text>
      </DetailField>
      <DetailField icon={ICONS.flag} label="Purpose" color="#0891b2" empty={!dept.purpose && 'No purpose set.'}>
        <Text style={styles.detailBody} maxFontSizeMultiplier={1.4}>
          {dept.purpose}
        </Text>
      </DetailField>
    </View>
  );
}
