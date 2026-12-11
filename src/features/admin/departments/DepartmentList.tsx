import { SymbolView } from 'expo-symbols';
import { ScrollView, Text, TextInput, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import {
  AllChip,
  DEPT_ACCENT,
  ICONS,
  MUTED,
  SourceBadge,
  tint,
  type Department,
} from '@/features/admin/departments/departmentShared';
import { styles } from '@/features/admin/departments/departmentsStyles';

/** Searchable department list (phone list screen / wide-screen sidebar). */
export function DepartmentList({
  departments,
  viewingId,
  onSelect,
  searchQuery,
  onSearchChange,
  isMobile,
  height,
}: {
  departments: Department[];
  viewingId: string | null;
  onSelect: (id: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  isMobile: boolean;
  height: number;
}) {
  return (
    <View style={styles.paper}>
      <View style={styles.searchWrap}>
        <View style={styles.search}>
          <SymbolView name={ICONS.search} size={18} tintColor={MUTED} />
          <TextInput
            value={searchQuery}
            onChangeText={onSearchChange}
            placeholder="Search departments…"
            placeholderTextColor={MUTED}
            style={styles.searchInput}
            maxFontSizeMultiplier={1.4}
            accessibilityLabel="Search departments"
            returnKeyType="search"
          />
          {searchQuery ? (
            <Pressable
              hitSlop={10}
              onPress={() => onSearchChange('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search">
              <SymbolView name={ICONS.close} size={15} tintColor="rgba(0,0,0,0.54)" />
            </Pressable>
          ) : null}
        </View>
      </View>
      <ScrollView
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        style={!isMobile ? { maxHeight: Math.max(240, height - 320) } : undefined}>
        {departments.length === 0 ? (
          <Text style={styles.noMatch} maxFontSizeMultiplier={1.4}>
            No departments match your search.
          </Text>
        ) : (
          departments.map((dept) => {
            const active = dept._id === viewingId;
            return (
              <Pressable
                key={dept._id}
                onPress={() => onSelect(dept._id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  styles.listRow,
                  { borderLeftColor: active ? DEPT_ACCENT : 'transparent' },
                  active ? { backgroundColor: tint(DEPT_ACCENT, '0F') } : pressed && styles.listRowPressed,
                ]}>
                <View style={styles.listIcon}>
                  <SymbolView name={ICONS.apartment} size={16} tintColor="#fff" />
                </View>
                <View style={styles.listText}>
                  <View style={styles.listNameRow}>
                    {!dept.isAll ? <SourceBadge source={dept.source} /> : null}
                    <Text style={styles.listName} numberOfLines={1} maxFontSizeMultiplier={1.4}>
                      {dept.departmentName}
                    </Text>
                    {dept.isAll ? <AllChip /> : null}
                  </View>
                  <Text style={styles.listSub} numberOfLines={1} maxFontSizeMultiplier={1.4}>
                    {dept.isAll
                      ? 'Applies to every department'
                      : dept.parentDepartment
                        ? `Reports under ${dept.parentDepartment}`
                        : 'No parent department'}
                  </Text>
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}
