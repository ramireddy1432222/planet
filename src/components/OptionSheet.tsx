import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TextInput, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { BP_BORDER, HEADING, ICONS, MUTED } from '@/features/admin/departments/departmentShared';
import { matchesWords } from '@/features/admin/roles/roleShared';

export type SheetOption = {
  key: string;
  label: string;
  /** Group heading (e.g. the department); options should arrive sorted by it. */
  group?: string;
  /** Small text on the right (e.g. a routine's time). */
  hint?: string;
};

type Row = { type: 'header'; key: string; label: string } | { type: 'option'; key: string; option: SheetOption };

/**
 * Searchable list in a sheet, the mobile form of the web's Autocomplete:
 * one choice (closes on tap), or ticks for several. With allowCustom the
 * typed text can be used as a new value.
 */
export function OptionSheet({
  visible,
  title,
  options,
  selected,
  multi,
  color = '#1976d2',
  allowCustom,
  searchPlaceholder = 'Search…',
  emptyText,
  onToggle,
  onClose,
}: {
  visible: boolean;
  title: string;
  options: SheetOption[];
  selected: string[];
  multi?: boolean;
  color?: string;
  allowCustom?: boolean;
  searchPlaceholder?: string;
  emptyText: string;
  onToggle: (key: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const typed = query.trim();
  const filtered = options.filter((o) => matchesWords({ name: o.label, department: o.group }, query));
  const showCustom = allowCustom && !!typed && !options.some((o) => o.label.toLowerCase() === typed.toLowerCase());

  const rows: Row[] = [];
  let lastGroup: string | undefined;
  for (const option of filtered) {
    if (option.group !== undefined && option.group !== lastGroup) {
      rows.push({ type: 'header', key: `h:${option.group}`, label: option.group });
      lastGroup = option.group;
    }
    rows.push({ type: 'option', key: option.key, option });
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      onDismiss={() => setQuery('')}
      statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close">
        <Pressable style={styles.sheet} onPress={() => {}} accessibilityViewIsModal>
          <Text style={styles.title} maxFontSizeMultiplier={1.3}>
            {title}
          </Text>
          <View style={styles.search}>
            <SymbolView name={ICONS.search} size={18} tintColor={MUTED} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={searchPlaceholder}
              placeholderTextColor={MUTED}
              style={styles.searchInput}
              maxFontSizeMultiplier={1.4}
              accessibilityLabel={`Search ${title}`}
              returnKeyType="done"
              onSubmitEditing={() => {
                if (showCustom) onToggle(typed);
              }}
            />
          </View>
          {showCustom ? (
            <Pressable
              onPress={() => onToggle(typed)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}>
              <SymbolView name={ICONS.add} size={18} tintColor="#1565c0" />
              <Text style={[styles.optionText, { color: '#1565c0' }]} numberOfLines={1} maxFontSizeMultiplier={1.4}>
                Use &quot;{typed}&quot;
              </Text>
            </Pressable>
          ) : null}
          <FlatList
            data={rows}
            keyExtractor={(r) => r.key}
            keyboardShouldPersistTaps="handled"
            style={styles.list}
            ListEmptyComponent={
              showCustom ? undefined : (
                <Text style={styles.empty} maxFontSizeMultiplier={1.4}>
                  {options.length ? 'No matches' : emptyText}
                </Text>
              )
            }
            renderItem={({ item }) => {
              if (item.type === 'header') {
                return (
                  <Text style={styles.groupHeader} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                    {item.label}
                  </Text>
                );
              }
              const { option } = item;
              const isSelected = selected.includes(option.key);
              return (
                <Pressable
                  onPress={() => onToggle(option.key)}
                  accessibilityRole={multi ? 'checkbox' : 'button'}
                  accessibilityState={multi ? { checked: isSelected } : { selected: isSelected }}
                  style={({ pressed }) => [
                    styles.option,
                    !multi && isSelected && styles.optionSelected,
                    pressed && styles.optionPressed,
                  ]}>
                  {multi ? (
                    <SymbolView
                      name={
                        isSelected
                          ? { ios: 'checkmark.square.fill', android: 'check_box', web: 'check_box' }
                          : { ios: 'square', android: 'check_box_outline_blank', web: 'check_box_outline_blank' }
                      }
                      size={22}
                      tintColor={color}
                    />
                  ) : null}
                  <Text style={styles.optionText} numberOfLines={1} maxFontSizeMultiplier={1.4}>
                    {option.label}
                  </Text>
                  {option.hint ? (
                    <Text style={styles.hint} maxFontSizeMultiplier={1.3}>
                      {option.hint}
                    </Text>
                  ) : null}
                  {!multi && isSelected ? <SymbolView name={ICONS.check} size={18} tintColor={color} /> : null}
                </Pressable>
              );
            }}
          />
          {multi ? (
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              style={({ pressed }) => [styles.done, { backgroundColor: color }, pressed && { opacity: 0.85 }]}>
              <Text style={styles.doneText} maxFontSizeMultiplier={1.3}>
                Done
              </Text>
            </Pressable>
          ) : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  sheet: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '80%',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingTop: 16,
    paddingBottom: 8,
    overflow: 'hidden',
  },
  title: { fontSize: 16, fontWeight: '700', color: HEADING, paddingHorizontal: 16, marginBottom: 12 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: BP_BORDER,
    borderRadius: 8,
    backgroundColor: '#f8fafc',
  },
  searchInput: { flex: 1, minHeight: 44, fontSize: 15, color: 'rgba(0,0,0,0.87)' },
  list: { flexGrow: 0 },
  empty: { color: 'rgba(0,0,0,0.6)', fontSize: 14, paddingHorizontal: 16, paddingVertical: 14 },
  groupHeader: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
    fontSize: 11,
    fontWeight: '700',
    color: MUTED,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  option: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingHorizontal: 16 },
  optionSelected: { backgroundColor: 'rgba(25,118,210,0.08)' },
  optionPressed: { backgroundColor: 'rgba(0,0,0,0.04)' },
  optionText: { flex: 1, fontSize: 15, color: 'rgba(0,0,0,0.87)' },
  hint: { fontSize: 12, fontWeight: '600', color: '#d97706' },
  done: {
    alignSelf: 'flex-end',
    minHeight: 40,
    paddingHorizontal: 18,
    marginTop: 8,
    marginRight: 16,
    marginBottom: 6,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneText: { color: '#fff', fontSize: 14, fontWeight: '700' },
});
