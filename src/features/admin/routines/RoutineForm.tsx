import { SymbolView } from 'expo-symbols';
import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  type TextInputProps,
} from 'react-native';

import { Pressable } from '@/components/Pressable';
import { OptionSheet } from '@/components/OptionSheet';
import { RichTextEditor } from '@/components/RichTextEditor';
import { ICONS, type IconName } from '@/features/admin/departments/departmentShared';
import {
  ROUTINE_ACCENT,
  SCHEDULE_ACCENT,
  activityIcon,
  roleLabel,
  type ActivityType,
  type Role,
} from '@/features/admin/routines/routineShared';
import { LINK, MUTED, PRIMARY, STANDARD_ACCENT, styles, tint } from '@/features/admin/routines/routineFormStyles';
import { formatScheduleLabel } from '@/utils/routineRecurrence';

type Props = {
  title: string;
  activityType: ActivityType;
  onActivityTypeChange: (t: ActivityType) => void;
  name: string;
  onNameChange: (v: string) => void;
  department: string;
  onDepartmentChange: (v: string) => void;
  departments: string[];
  /** "Don't see your department? Create one". */
  onCreateDepartment?: () => void;
  roles: Role[];
  selectedRoles: Role[];
  onRolesChange: (r: Role[]) => void;
  /** null for standard operations. */
  recurrence: unknown;
  onOpenSchedule: () => void;
  procedure: string;
  onProcedureChange: (v: string) => void;
  /** Back arrow in the header. */
  onCancel: () => void;
  compact: boolean;
};

type Tab = 'procedure' | 'roles';

const TYPES: { value: ActivityType; label: string; desc: string; color: string }[] = [
  { value: 'routine', label: 'Routine', desc: 'Repeats on a schedule', color: ROUTINE_ACCENT },
  { value: 'standard_task', label: 'Standard Operation', desc: 'Done when needed, step by step', color: STANDARD_ACCENT },
];

const CLOCK: IconName = { ios: 'clock', android: 'event_repeat', web: 'event_repeat' };

/**
 * Add / edit a routine or standard operation (the web's RoutineFormView).
 * The Cancel / Add bar is RoutineFormFooter, rendered by the screen outside its
 * scroll view so it stays at the bottom.
 */
export function RoutineForm(props: Props) {
  const {
    title,
    activityType,
    onActivityTypeChange,
    name,
    onNameChange,
    department,
    onDepartmentChange,
    departments,
    onCreateDepartment,
    roles,
    selectedRoles,
    onRolesChange,
    recurrence,
    onOpenSchedule,
    procedure,
    onProcedureChange,
    onCancel,
    compact,
  } = props;
  const { width } = useWindowDimensions();
  const twoColumns = width >= 900;

  const [deptPickerOpen, setDeptPickerOpen] = useState(false);
  const [tab, setTab] = useState<Tab>('procedure');

  const isRoutine = activityType === 'routine';
  const scheduleLabel = formatScheduleLabel(recurrence);
  const selectedRoleIds = new Set(selectedRoles.map((r) => r._id));
  const pad = compact ? 18 : 24;

  const toggleRole = (role: Role) =>
    onRolesChange(
      selectedRoleIds.has(role._id) ? selectedRoles.filter((r) => r._id !== role._id) : [...selectedRoles, role],
    );

  const typeCard = (
    <SectionCard title="Activity type" padding={pad}>
      <View style={styles.typeToggle} accessibilityRole="radiogroup">
        {TYPES.map(({ value, label, desc, color }) => {
          const active = activityType === value;
          return (
            <Pressable
              key={value}
              onPress={() => onActivityTypeChange(value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              accessibilityLabel={`${label}. ${desc}`}
              style={({ pressed }) => [
                styles.typeHalf,
                active && { backgroundColor: color, boxShadow: `0px 2px 6px ${tint(color, '55')}` },
                pressed && !active && styles.typeHalfPressed,
              ]}>
              <SymbolView name={activityIcon(value)} size={16} tintColor={active ? '#fff' : color} />
              <Text
                style={[styles.typeHalfText, active && styles.typeHalfTextActive]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
                maxFontSizeMultiplier={1.3}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.typeDesc} maxFontSizeMultiplier={1.3}>
        {TYPES.find((t) => t.value === activityType)?.desc}
      </Text>
    </SectionCard>
  );

  const detailsCard = (
    <SectionCard title="Details" padding={pad}>
      <FieldLabel label="Activity name" />
      <FormInput
        icon={ICONS.edit}
        value={name}
        onChangeText={onNameChange}
        placeholder={isRoutine ? 'e.g. Reconcile ledgers' : 'e.g. Onboard a new employee'}
        accessibilityLabel="Activity name"
      />

      <FieldLabel label="Department" />
      <Pressable
        onPress={() => setDeptPickerOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`Department${department ? `: ${department}` : ''}`}
        style={({ pressed }) => [styles.field, pressed && styles.fieldPressed]}>
        <SymbolView name={ICONS.apartment} size={18} tintColor={MUTED} />
        <Text numberOfLines={1} style={[styles.fieldText, !department && styles.placeholder]} maxFontSizeMultiplier={1.4}>
          {department || 'Select or type department'}
        </Text>
        {department ? (
          <Pressable
            hitSlop={8}
            onPress={() => onDepartmentChange('')}
            accessibilityRole="button"
            accessibilityLabel="Clear department">
            <SymbolView name={ICONS.close} size={18} tintColor={MUTED} />
          </Pressable>
        ) : (
          <SymbolView name={ICONS.expand} size={18} tintColor={MUTED} />
        )}
      </Pressable>
      {onCreateDepartment ? (
        <Pressable
          onPress={onCreateDepartment}
          accessibilityRole="link"
          style={({ pressed }) => [styles.createLink, pressed && { opacity: 0.6 }]}>
          <SymbolView name={ICONS.add} size={16} tintColor={LINK} />
          <Text style={styles.createLinkText} maxFontSizeMultiplier={1.3}>
            Don&apos;t see your department? Create one
          </Text>
        </Pressable>
      ) : null}
    </SectionCard>
  );

  const scheduleCard = isRoutine ? (
    <Pressable
      onPress={onOpenSchedule}
      accessibilityRole="button"
      accessibilityLabel={scheduleLabel ? `Schedule: ${scheduleLabel}. Edit schedule` : 'Set schedule'}
      style={({ pressed }) => [styles.card, styles.scheduleCard, { padding: pad }, pressed && styles.fieldPressed]}>
      <View style={[styles.typeIcon, { backgroundColor: tint(SCHEDULE_ACCENT, '1a') }]}>
        <SymbolView name={CLOCK} size={20} tintColor={SCHEDULE_ACCENT} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.scheduleTitle} maxFontSizeMultiplier={1.3}>
          Schedule
        </Text>
        <Text
          style={[styles.scheduleText, !scheduleLabel && styles.placeholder]}
          numberOfLines={2}
          maxFontSizeMultiplier={1.3}>
          {scheduleLabel || 'Not set yet. Choose when it repeats.'}
        </Text>
      </View>
      <View style={styles.schedulePill}>
        <Text style={styles.schedulePillText} maxFontSizeMultiplier={1.3}>
          {scheduleLabel ? 'Edit' : 'Set'}
        </Text>
      </View>
    </Pressable>
  ) : null;

  const editorCard = (
    <View style={[styles.card, { padding: pad }, twoColumns && styles.editorColumn]}>
      <View style={styles.segment} accessibilityRole="tablist">
        <SegmentButton
          label="Procedure"
          icon={{ ios: 'text.alignleft', android: 'notes', web: 'notes' }}
          active={tab === 'procedure'}
          onPress={() => setTab('procedure')}
        />
        <SegmentButton
          label="Roles"
          icon={{ ios: 'person.2', android: 'group', web: 'group' }}
          active={tab === 'roles'}
          onPress={() => setTab('roles')}
          count={selectedRoles.length}
        />
      </View>

      {tab === 'procedure' ? (
        <RichTextEditor
          value={procedure}
          onChange={onProcedureChange}
          placeholder="Write the step-by-step instructions or standard operating procedure (SOP) for carrying out this task…"
          minHeight={compact ? 300 : 400}
          accessibilityLabel="Procedure"
          footerTip={
            <Text style={styles.tip} maxFontSizeMultiplier={1.3}>
              Tip: use the toolbar for headings, lists, links and colours
            </Text>
          }
        />
      ) : roles.length ? (
        <View>
          <Text style={styles.rolesHint} maxFontSizeMultiplier={1.3}>
            Pick the roles that carry out this activity.
          </Text>
          <View style={styles.chips}>
            {roles.map((role) => {
              const checked = selectedRoleIds.has(role._id);
              return (
                <Pressable
                  key={role._id}
                  onPress={() => toggleRole(role)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked }}
                  style={({ pressed }) => [styles.chip, checked && styles.chipSelected, pressed && styles.chipPressed]}>
                  <SymbolView
                    name={checked ? ICONS.check : ICONS.add}
                    size={14}
                    tintColor={checked ? '#fff' : MUTED}
                  />
                  <Text
                    style={[styles.chipText, checked && styles.chipTextSelected]}
                    numberOfLines={1}
                    maxFontSizeMultiplier={1.4}>
                    {roleLabel(role)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : (
        <View style={styles.emptyRoles}>
          <SymbolView name={{ ios: 'person.2', android: 'group', web: 'group' }} size={28} tintColor="#cbd5e1" />
          <Text style={styles.noOptions} maxFontSizeMultiplier={1.4}>
            No roles yet. Add them on the Roles page.
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <View>
      <View style={styles.header}>
        <Pressable
          onPress={onCancel}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel="Back to Routines"
          style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}>
          <SymbolView name={ICONS.back} size={20} tintColor="#475569" />
        </Pressable>
        <View style={styles.flex}>
          <Text style={[styles.pageTitle, compact && styles.pageTitleCompact]} maxFontSizeMultiplier={1.3} accessibilityRole="header">
            {title}
          </Text>
          <Text style={styles.pageSubtitle} maxFontSizeMultiplier={1.3}>
            Set up the activity, write its procedure and pick who does it.
          </Text>
        </View>
      </View>

      <View style={twoColumns ? styles.columns : styles.stack}>
        <View style={[styles.stack, twoColumns && styles.basicsColumn]}>
          {typeCard}
          {detailsCard}
          {scheduleCard}
        </View>
        {editorCard}
      </View>

      <OptionSheet
        visible={deptPickerOpen}
        title="Department"
        allowCustom
        searchPlaceholder="Search or type a department…"
        options={departments.map((d) => ({ key: d, label: d }))}
        selected={department ? [department] : []}
        onClose={() => setDeptPickerOpen(false)}
        onToggle={(key) => {
          onDepartmentChange(key);
          setDeptPickerOpen(false);
        }}
        emptyText="No departments yet. Add them on the Departments page."
      />
    </View>
  );
}

type FooterProps = {
  isCreateMode: boolean;
  onCancel: () => void;
  onSave: () => void;
  onDelete?: () => void;
  saving?: boolean;
  compact: boolean;
};

/** Bottom action bar of the routine form: Delete (edit only), Cancel and Add / Save. */
export function RoutineFormFooter({ isCreateMode, onCancel, onSave, onDelete, saving, compact }: FooterProps) {
  return (
    <View style={[styles.footer, compact && styles.footerCompact]}>
      {!compact ? (
        <Text style={styles.footerText} maxFontSizeMultiplier={1.4}>
          {isCreateMode
            ? "You can edit this activity's details or schedule any time after creating it."
            : "You can edit this activity's details or schedule any time."}
        </Text>
      ) : null}
      <View style={[styles.footerButtons, compact && styles.footerButtonsCompact]}>
        {onDelete ? (
          <Pressable
            onPress={onDelete}
            accessibilityRole="button"
            accessibilityLabel="Delete"
            style={({ pressed }) => [styles.deleteButton, pressed && styles.deletePressed]}>
            <SymbolView name={ICONS.delete} size={18} tintColor="#d32f2f" />
            {!compact ? (
              <Text style={styles.deleteText} maxFontSizeMultiplier={1.3}>
                Delete
              </Text>
            ) : null}
          </Pressable>
        ) : null}
        <Pressable
          onPress={onCancel}
          accessibilityRole="button"
          style={({ pressed }) => [styles.outlineButton, compact && styles.flex, pressed && styles.outlinePressed]}>
          <Text style={styles.outlineText} maxFontSizeMultiplier={1.3}>
            Cancel
          </Text>
        </Pressable>
        <Pressable
          onPress={onSave}
          disabled={saving}
          accessibilityRole="button"
          accessibilityState={{ busy: !!saving, disabled: !!saving }}
          style={({ pressed }) => [
            styles.primaryButton,
            compact && styles.primaryButtonCompact,
            (pressed || saving) && { opacity: 0.85 },
          ]}>
          {saving ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <SymbolView name={isCreateMode ? ICONS.add : ICONS.check} size={18} tintColor="#fff" />
              <Text style={styles.primaryText} maxFontSizeMultiplier={1.3}>
                {isCreateMode ? 'Add' : 'Save'}
              </Text>
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}

function SectionCard({ title, padding, children }: { title: string; padding: number; children: ReactNode }) {
  return (
    <View style={[styles.card, { padding }]}>
      <Text style={styles.caption} maxFontSizeMultiplier={1.3}>
        {title}
      </Text>
      {children}
    </View>
  );
}

function FieldLabel({ label }: { label: string }) {
  return (
    <Text style={styles.label} maxFontSizeMultiplier={1.3}>
      {label} <Text style={styles.required}>*</Text>
    </Text>
  );
}

function SegmentButton({
  label,
  icon,
  active,
  onPress,
  count,
}: {
  label: string;
  icon: IconName;
  active: boolean;
  onPress: () => void;
  count?: number;
}) {
  const color = active ? PRIMARY : '#64748b';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      style={[styles.segmentButton, active && styles.segmentButtonActive]}>
      <SymbolView name={icon} size={16} tintColor={color} />
      <Text style={[styles.segmentText, { color }]} maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
      {count !== undefined ? (
        <View style={[styles.countBadge, active && styles.countBadgeActive]}>
          <Text style={[styles.countText, active && styles.countTextActive]} maxFontSizeMultiplier={1.3}>
            {count}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

function FormInput({ icon, ...props }: TextInputProps & { icon: IconName }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.field, styles.fieldGap, focused && styles.fieldFocused]}>
      <SymbolView name={icon} size={18} tintColor={focused ? PRIMARY : MUTED} />
      <TextInput
        {...props}
        placeholderTextColor="#94a3b8"
        selectionColor={PRIMARY}
        maxFontSizeMultiplier={1.4}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={styles.fieldInput}
      />
    </View>
  );
}
