import { LinearGradient } from 'expo-linear-gradient';
import { SymbolView } from 'expo-symbols';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { Pressable } from '@/components/Pressable';
import SaveButton from '@/components/SaveButton';
import {
  BP_ACCENT,
  BP_BORDER,
  DEPT_ACCENT,
  HEADING,
  ICONS,
  MUTED,
  type Department,
  type DepartmentPayload,
  type IconName,
} from '@/features/admin/departments/departmentShared';

type Props = {
  isCreateMode: boolean;
  values: DepartmentPayload;
  onChange: (patch: Partial<DepartmentPayload>) => void;
  departments: Department[];
  onBack: () => void;
  onSave: () => void;
  onDelete: () => void;
  saving?: boolean;
  compact: boolean;
};

/** Create / edit form for one department (the web "FORM VIEW"). */
export function DepartmentForm({
  isCreateMode,
  values,
  onChange,
  departments,
  onBack,
  onSave,
  onDelete,
  saving,
  compact,
}: Props) {
  const [pickerOpen, setPickerOpen] = useState(false);

  const parentOptions = useMemo(
    () => departments.filter((d) => !d.isAll && d.departmentName !== values.departmentName),
    [departments, values.departmentName],
  );
  const parentValue =
    departments.find((d) =>
      values.parentDepartmentId ? d._id === values.parentDepartmentId : d.departmentName === values.parentDepartment,
    ) ?? null;

  return (
    <View>
      {/* back + page title */}
      <View style={styles.titleBlock}>
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          style={({ pressed }) => [styles.backChip, pressed && styles.backChipPressed]}>
          {({ pressed }) => (
            <>
              <SymbolView name={ICONS.back} size={13} tintColor={pressed ? '#185FA5' : '#64748b'} />
              <Text style={[styles.backChipText, pressed && { color: '#185FA5' }]} maxFontSizeMultiplier={1.3}>
                Back to Departments
              </Text>
            </>
          )}
        </Pressable>
        <Text style={styles.pageTitle} maxFontSizeMultiplier={1.3} accessibilityRole="header">
          {isCreateMode ? 'Create New Department' : 'Edit Department'}
        </Text>
        <Text style={styles.pageSubtitle} maxFontSizeMultiplier={1.4}>
          {isCreateMode ? 'Fill in the details below to add a new department.' : 'Update the department details below.'}
        </Text>
      </View>

      {/* form card */}
      <View style={styles.card}>
        <LinearGradient colors={[DEPT_ACCENT, BP_ACCENT]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.strip} />

        <View style={{ padding: compact ? 24 : 32 }}>
          <FieldLabel icon={ICONS.apartment} color={DEPT_ACCENT} label="Department Name" />
          <FormInput
            placeholder="e.g. Engineering"
            value={values.departmentName}
            onChangeText={(departmentName) => onChange({ departmentName })}
            accessibilityLabel="Department Name"
          />

          <FieldLabel icon={ICONS.tree} color="#16a34a" label="Parent Department" />
          <Pressable
            onPress={() => setPickerOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`Parent Department${parentValue ? `: ${parentValue.departmentName}` : ''}`}
            style={[styles.input, styles.select]}>
            <Text
              numberOfLines={1}
              style={[styles.selectText, !parentValue && styles.placeholder]}
              maxFontSizeMultiplier={1.4}>
              {parentValue?.departmentName || 'Select parent department (optional)'}
            </Text>
            {parentValue ? (
              <Pressable
                hitSlop={8}
                onPress={() => onChange({ parentDepartment: '', parentDepartmentId: null })}
                accessibilityRole="button"
                accessibilityLabel="Clear parent department">
                <SymbolView name={ICONS.close} size={18} tintColor="rgba(0,0,0,0.54)" />
              </Pressable>
            ) : null}
            <SymbolView name={ICONS.expand} size={22} tintColor="rgba(0,0,0,0.54)" />
          </Pressable>

          <FieldLabel icon={ICONS.description} color="#7c3aed" label="Description" />
          <FormInput
            multiline
            placeholder="Brief description of the department"
            value={values.description}
            onChangeText={(description) => onChange({ description })}
            accessibilityLabel="Description"
          />

          <FieldLabel icon={ICONS.flag} color="#d97706" label="Missions / Strategic Goals" />
          <FormInput
            multiline
            placeholder="e.g. Drive innovation and product excellence"
            value={values.missionsGoals}
            onChangeText={(missionsGoals) => onChange({ missionsGoals })}
            accessibilityLabel="Missions / Strategic Goals"
          />

          <FieldLabel icon={ICONS.flag} color="#0891b2" label="Purpose of Department" />
          <FormInput
            multiline
            placeholder="e.g. Build and maintain core platform"
            value={values.purpose}
            onChangeText={(purpose) => onChange({ purpose })}
            accessibilityLabel="Purpose of Department"
            last
          />

          {/* actions */}
          <View style={styles.actions}>
            <SaveButton onPress={onSave} loading={saving} />
            {!isCreateMode ? (
              <Pressable
                onPress={onDelete}
                accessibilityRole="button"
                style={({ pressed }) => [styles.deleteButton, pressed && styles.deletePressed]}>
                <Text style={styles.deleteText} maxFontSizeMultiplier={1.3}>
                  Delete
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>

      <ParentPicker
        visible={pickerOpen}
        options={parentOptions}
        selectedId={parentValue?._id ?? null}
        onClose={() => setPickerOpen(false)}
        onSelect={(d) => {
          onChange({ parentDepartment: d.departmentName || '', parentDepartmentId: d._id || null });
          setPickerOpen(false);
        }}
      />
    </View>
  );
}

function FieldLabel({ icon, color, label }: { icon: IconName; color: string; label: string }) {
  return (
    <View style={styles.label}>
      <SymbolView name={icon} size={16} tintColor={color} />
      <Text style={styles.labelText} maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
    </View>
  );
}

/** Outlined input with radius 8 (the web TextField with borderRadius 2). */
function FormInput({ multiline, last, ...props }: TextInputProps & { last?: boolean }) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      {...props}
      multiline={multiline}
      textAlignVertical={multiline ? 'top' : 'center'}
      placeholderTextColor="rgba(0,0,0,0.42)"
      selectionColor="#1976d2"
      maxFontSizeMultiplier={1.4}
      onFocus={(e) => {
        setFocused(true);
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        props.onBlur?.(e);
      }}
      style={[
        styles.input,
        multiline && styles.multiline,
        focused && styles.inputFocused,
        last && { marginBottom: 32 },
      ]}
    />
  );
}

/** Searchable list in a sheet, standing in for the web Autocomplete. */
function ParentPicker({
  visible,
  options,
  selectedId,
  onClose,
  onSelect,
}: {
  visible: boolean;
  options: Department[];
  selectedId: string | null;
  onClose: () => void;
  onSelect: (d: Department) => void;
}) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const filtered = q ? options.filter((d) => d.departmentName?.toLowerCase().includes(q)) : options;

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
          <Text style={styles.sheetTitle} maxFontSizeMultiplier={1.3}>
            Parent Department
          </Text>
          <View style={styles.sheetSearch}>
            <SymbolView name={ICONS.search} size={18} tintColor={MUTED} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search…"
              placeholderTextColor={MUTED}
              style={styles.sheetSearchInput}
              maxFontSizeMultiplier={1.4}
              accessibilityLabel="Search parent department"
            />
          </View>
          <FlatList
            data={filtered}
            keyExtractor={(d) => d._id}
            keyboardShouldPersistTaps="handled"
            style={styles.sheetList}
            ListEmptyComponent={
              <Text style={styles.noOptions} maxFontSizeMultiplier={1.4}>
                No options
              </Text>
            }
            renderItem={({ item }) => {
              const selected = item._id === selectedId;
              return (
                <Pressable
                  onPress={() => onSelect(item)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  style={({ pressed }) => [
                    styles.option,
                    selected && styles.optionSelected,
                    pressed && styles.optionPressed,
                  ]}>
                  <Text style={styles.optionText} numberOfLines={1} maxFontSizeMultiplier={1.4}>
                    {item.departmentName}
                  </Text>
                  {selected ? <SymbolView name={ICONS.check} size={18} tintColor="#1976d2" /> : null}
                </Pressable>
              );
            }}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  titleBlock: {
    marginBottom: 24,
  },
  backChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    minHeight: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: BP_BORDER,
    backgroundColor: '#f8fafc',
    marginBottom: 20,
  },
  backChipPressed: {
    borderColor: BP_ACCENT,
  },
  backChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: HEADING,
    marginBottom: 4,
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  card: {
    width: '100%',
    maxWidth: 680,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: BP_BORDER,
    backgroundColor: '#fff',
    boxShadow: '0px 4px 24px rgba(10,22,40,0.06)',
  },
  strip: {
    height: 6,
  },
  label: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  labelText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    minHeight: 56,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.23)',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: 'rgba(0,0,0,0.87)',
    marginBottom: 24,
    backgroundColor: '#fff',
  },
  multiline: {
    minHeight: 80,
    maxHeight: 170,
    paddingTop: 16,
  },
  inputFocused: {
    borderColor: '#1976d2',
    outlineWidth: 1,
    outlineStyle: 'solid',
    outlineColor: '#1976d2',
  },
  select: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 0,
  },
  selectText: {
    flex: 1,
    fontSize: 16,
    color: 'rgba(0,0,0,0.87)',
  },
  placeholder: {
    color: 'rgba(0,0,0,0.42)',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  deleteButton: {
    minHeight: 44,
    minWidth: 120,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(211,47,47,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deletePressed: {
    backgroundColor: 'rgba(211,47,47,0.06)',
  },
  deleteText: {
    color: '#d32f2f',
    fontSize: 15,
    fontWeight: '600',
  },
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
    maxHeight: '75%',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingTop: 16,
    paddingBottom: 8,
    overflow: 'hidden',
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: HEADING,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sheetSearch: {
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
  sheetSearchInput: {
    flex: 1,
    minHeight: 44,
    fontSize: 15,
    color: 'rgba(0,0,0,0.87)',
  },
  sheetList: {
    flexGrow: 0,
  },
  noOptions: {
    color: 'rgba(0,0,0,0.6)',
    fontSize: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 16,
  },
  optionSelected: {
    backgroundColor: 'rgba(25,118,210,0.08)',
  },
  optionPressed: {
    backgroundColor: 'rgba(0,0,0,0.04)',
  },
  optionText: {
    flex: 1,
    fontSize: 15,
    color: 'rgba(0,0,0,0.87)',
  },
});
