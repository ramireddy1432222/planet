import { SymbolView } from 'expo-symbols';
import { ScrollView, Text, TextInput, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { ICONS, MUTED, tint } from '@/features/admin/departments/departmentShared';
import { ROLE_ACCENT, ROLE_ICONS, type RoleRecord } from '@/features/admin/roles/roleShared';
import { styles } from '@/features/admin/roles/rolesStyles';

type Props = {
  groupedRoles: [string, RoleRecord[]][];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  viewingRoleId: string | null;
  onSelect: (id: string) => void;
  showHeadToggle: boolean;
  isMobile: boolean;
  height: number;
};

/** Roles list: search box + roles grouped by department. */
export function RoleList({
  groupedRoles,
  searchQuery,
  setSearchQuery,
  viewingRoleId,
  onSelect,
  showHeadToggle,
  isMobile,
  height,
}: Props) {
  return (
    <View style={styles.paper}>
      <View style={styles.searchWrap}>
        <View style={styles.search}>
          <SymbolView name={ICONS.search} size={18} tintColor={MUTED} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search roles…"
            placeholderTextColor={MUTED}
            style={styles.searchInput}
            maxFontSizeMultiplier={1.4}
            accessibilityLabel="Search roles"
            returnKeyType="search"
          />
          {searchQuery ? (
            <Pressable
              hitSlop={10}
              onPress={() => setSearchQuery('')}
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
        {groupedRoles.length === 0 ? (
          <Text style={styles.noMatch} maxFontSizeMultiplier={1.4}>
            No roles match your search.
          </Text>
        ) : (
          groupedRoles.map(([dept, list]) => (
            <View key={dept}>
              <Text style={styles.groupTitle} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                {dept}
              </Text>
              {list.map((role) => {
                const active = role._id === viewingRoleId;
                return (
                  <Pressable
                    key={role._id}
                    onPress={() => onSelect(role._id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={({ pressed }) => [
                      styles.listRow,
                      { borderLeftColor: active ? ROLE_ACCENT : 'transparent' },
                      active ? { backgroundColor: tint(ROLE_ACCENT, '0F') } : pressed && styles.listRowPressed,
                    ]}>
                    <View style={styles.listIcon}>
                      <SymbolView name={ROLE_ICONS.work} size={16} tintColor="#fff" />
                    </View>
                    <View style={styles.listText}>
                      <View style={styles.listNameRow}>
                        <Text style={styles.listName} numberOfLines={1} maxFontSizeMultiplier={1.4}>
                          {role.roleName}
                        </Text>
                        {showHeadToggle && role.isDepartmentHead ? (
                          <View style={[styles.headChip, styles.headChipSmall]}>
                            <Text style={[styles.headChipText, { fontSize: 10 }]} maxFontSizeMultiplier={1.2}>
                              Head of department
                            </Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={styles.listSub} numberOfLines={1} maxFontSizeMultiplier={1.4}>
                        {role.routines?.length || 0} routines · {role.kpiTemplates?.length || 0} KPIs
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}
