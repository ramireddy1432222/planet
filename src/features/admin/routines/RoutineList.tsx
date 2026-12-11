import { SymbolView } from 'expo-symbols';
import { ScrollView, Text, TextInput, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { DEPT_ACCENT, ICONS, MUTED, SourceBadge, tint } from '@/features/admin/departments/departmentShared';
import { ROUTINE_ACCENT, activityIcon, type Routine } from '@/features/admin/routines/routineShared';
import { styles } from '@/features/admin/routines/routinesStyles';
import { formatSchedulePattern, isKnownRecurrence, recurrenceToDialogForm } from '@/utils/routineRecurrence';

/** Searchable routine list grouped by department (phone list screen / wide-screen sidebar). */
export function RoutineList({
  grouped,
  viewingId,
  onSelect,
  searchQuery,
  onSearchChange,
  isMobile,
  height,
}: {
  grouped: [string, Routine[]][];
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
            placeholder="Search routines…"
            placeholderTextColor={MUTED}
            style={styles.searchInput}
            maxFontSizeMultiplier={1.4}
            accessibilityLabel="Search routines"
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
        {grouped.length === 0 ? (
          <Text style={styles.noMatch} maxFontSizeMultiplier={1.4}>
            No routines match your search.
          </Text>
        ) : (
          grouped.map(([dept, list]) => (
            <View key={dept}>
              <View style={styles.groupHeader}>
                <SymbolView name={ICONS.apartment} size={13} tintColor={DEPT_ACCENT} />
                <Text style={styles.groupTitle} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                  {dept}
                </Text>
                <Text style={styles.groupCount} maxFontSizeMultiplier={1.3}>
                  {list.length}
                </Text>
              </View>
              {list.map((routine) => {
                const active = routine.id === viewingId;
                const label =
                  routine.activityType === 'standard_task'
                    ? 'Standard operation'
                    : isKnownRecurrence(routine.recurrence)
                      ? formatSchedulePattern(recurrenceToDialogForm({ name: '', recurrence: routine.recurrence }))
                      : routine.recurrence
                        ? 'Custom schedule'
                        : 'No schedule';
                return (
                  <Pressable
                    key={routine.id}
                    onPress={() => onSelect(routine.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={({ pressed }) => [
                      styles.listRow,
                      { borderLeftColor: active ? ROUTINE_ACCENT : 'transparent' },
                      active ? { backgroundColor: tint(ROUTINE_ACCENT, '0F') } : pressed && styles.listRowPressed,
                    ]}>
                    <View style={styles.listIcon}>
                      <SymbolView name={activityIcon(routine.activityType)} size={16} tintColor="#fff" />
                    </View>
                    <View style={styles.listText}>
                      <View style={styles.listNameRow}>
                        <SourceBadge source={routine.source === 'master' ? 'master' : 'admin'} />
                        <Text style={styles.listName} numberOfLines={1} maxFontSizeMultiplier={1.4}>
                          {routine.name}
                        </Text>
                      </View>
                      <Text style={styles.listSub} numberOfLines={1} maxFontSizeMultiplier={1.4}>
                        {label}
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
