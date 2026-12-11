import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';

import { Pressable } from '@/components/Pressable';
import { RichTextEditor } from '@/components/RichTextEditor';
import { BP_ACCENT, BP_PRIMARY, ICONS, MUTED, type IconName } from '@/features/admin/departments/departmentShared';
import { OptionSheet } from '@/components/OptionSheet';
import {
  C_GREEN,
  C_PURPLE,
  C_TEAL,
  HEAD_ACCENT,
  ROLE_ICONS,
  buildOptionList,
  groupRoleRoutines,
  type CatalogItem,
  type RoleCapability,
  type RoleKpi,
  type RoleRecord,
  type RoleRoutine,
} from '@/features/admin/roles/roleShared';
import { CapabilitiesTab, KpisTab, RoutinesTab } from '@/features/admin/roles/RoleFormTabs';
import {
  FieldLabel,
  LinkButton,
  OutlineButton,
  PrimaryButton,
  SelectBox,
} from '@/features/admin/roles/roleFormParts';
import { styles } from '@/features/admin/roles/roleFormStyles';
import type { Routine } from '@/features/admin/routines/routineShared';
import { formatScheduleTime, isKnownRecurrence } from '@/utils/routineRecurrence';

export type RoleFormState = {
  roleName: string;
  description: string;
  department: string;
  departmentId: string | null;
  isDepartmentHead: boolean;
  reportingManager: string;
  reportingManagerRoleId: string | null;
  routines: RoleRoutine[];
  kpiTemplates: RoleKpi[];
  capabilities: RoleCapability[];
};

export type RoleTab = 'description' | 'routines' | 'kpis' | 'capabilities';

type Props = {
  form: RoleFormState;
  setForm: (update: (f: RoleFormState) => RoleFormState) => void;
  isCreateMode: boolean;
  compact: boolean;
  activeTab: RoleTab;
  onTabChange: (t: RoleTab) => void;
  departments: { _id: string; departmentName: string }[];
  /** Other roles, for Reporting Manager. */
  managerOptions: RoleRecord[];
  routineCatalog: Routine[];
  kpiCatalog: CatalogItem[];
  capabilityCatalog: CatalogItem[];
  isOrgOff: (name: string) => boolean;
  showHeadToggle: boolean;
  headError: string;
  onClearHeadError: () => void;
  canSubscribe: boolean;
  kpiWeightTotal: number;
  onCreateDepartment: () => void;
  onCreateRoutine: () => void;
  onCreateKpi: () => void;
  onRemoveKpi: (name: string) => void;
  onCancel: () => void;
  onSave: () => void;
  onSubscribe: () => void;
  onDelete?: () => void;
  saving?: boolean;
};

/** Create / edit a role (the web's RolesPage form view). */
export function RoleForm(props: Props) {
  const {
    form,
    setForm,
    isCreateMode,
    compact,
    activeTab,
    onTabChange,
    departments,
    managerOptions,
    routineCatalog,
    kpiCatalog,
    capabilityCatalog,
    isOrgOff,
    showHeadToggle,
    headError,
    onClearHeadError,
    canSubscribe,
    kpiWeightTotal,
    onCreateDepartment,
    onCreateRoutine,
    onCreateKpi,
    onRemoveKpi,
    onCancel,
    onSave,
    onSubscribe,
    onDelete,
    saving,
  } = props;
  const { width } = useWindowDimensions();
  const twoColumns = width >= 900;
  const [sheet, setSheet] = useState<'department' | 'manager' | 'routines' | 'kpis' | 'capabilities' | null>(null);

  const departmentLabel = form.department.trim();
  const selectedRoutines = form.routines.filter((r) => r.name?.trim());
  const selectedKpis = form.kpiTemplates.filter((k) => k.kpiName?.trim());
  const selectedCaps = form.capabilities.filter((c) => c.name?.trim());

  const routineItems: CatalogItem[] = routineCatalog.map((r) => ({ _id: r.id, name: r.name, department: r.department }));
  const routineOptions = buildOptionList(routineItems, selectedRoutines);
  const kpiOptions = buildOptionList(kpiCatalog, selectedKpis.map((k) => ({ name: k.kpiName })));
  const capabilityOptions = buildOptionList(capabilityCatalog, selectedCaps);

  const changeDepartment = (name: string, id: string | null) => {
    setForm((f) => ({
      ...f,
      department: name,
      departmentId: id,
      isDepartmentHead: name.trim() ? f.isDepartmentHead : false,
    }));
    onClearHeadError();
  };

  const toggleRoutine = (name: string) =>
    setForm((f) => {
      if (f.routines.some((r) => r.name === name)) return { ...f, routines: f.routines.filter((r) => r.name !== name) };
      const c = routineCatalog.find((r) => r.name === name);
      return {
        ...f,
        routines: [
          ...f.routines,
          {
            adminRoutineId: c?.id ?? null,
            name,
            department: c?.department || '',
            procedure: c?.procedure || '',
            performedBy: 'User',
            activityType: c?.activityType || 'routine',
            notes: '',
            dueDate: '',
          },
        ],
      };
    });

  const toggleKpi = (name: string) => {
    if (form.kpiTemplates.some((k) => k.kpiName === name)) {
      onRemoveKpi(name);
      return;
    }
    setForm((f) => ({
      ...f,
      kpiTemplates: [...f.kpiTemplates, { kpiName: name, noOfDaysForKPITargets: 30, acceptable: 0, required: 0, target: 0 }],
    }));
  };

  /* ── left column ── */
  const basics = (
    <View style={[styles.card, styles.cardPad]}>
      <Text style={styles.caption} maxFontSizeMultiplier={1.3}>
        ROLE BASICS
      </Text>

      <FieldLabel text="Role Name *" />
      <TextInput
        value={form.roleName}
        onChangeText={(roleName) => setForm((f) => ({ ...f, roleName }))}
        placeholder="e.g. Senior Manager"
        placeholderTextColor="#94a3b8"
        selectionColor="#1976d2"
        maxFontSizeMultiplier={1.4}
        accessibilityLabel="Role Name"
        style={[styles.input, styles.fieldGap]}
      />

      <FieldLabel text="Department" />
      <SelectBox
        value={form.department}
        placeholder="Select or type department"
        onPress={() => setSheet('department')}
        onClear={form.department ? () => changeDepartment('', null) : undefined}
        label="Department"
      />
      <LinkButton text="Don't see your department? Create one" color={BP_PRIMARY} onPress={onCreateDepartment} />

      {showHeadToggle ? (
        <View style={styles.fieldGap}>
          <View style={styles.switchRow}>
            <Switch
              value={form.isDepartmentHead}
              disabled={!departmentLabel}
              onValueChange={(v) => {
                setForm((f) => ({ ...f, isDepartmentHead: v }));
                onClearHeadError();
              }}
              trackColor={{ true: `${HEAD_ACCENT}99`, false: '#cbd5e1' }}
              thumbColor={form.isDepartmentHead ? HEAD_ACCENT : '#f8fafc'}
              accessibilityLabel="Head of department"
            />
            <Text style={[styles.switchLabel, !departmentLabel && { color: MUTED }]} maxFontSizeMultiplier={1.3}>
              Head of department
            </Text>
          </View>
          <Text style={[styles.helper, !!headError && { color: '#d32f2f' }]} maxFontSizeMultiplier={1.4}>
            {headError ||
              (departmentLabel
                ? `People in this role create and manage ${departmentLabel}'s document templates and answer requests from other departments.`
                : 'Pick a department first')}
          </Text>
        </View>
      ) : (
        <View style={{ height: 18 }} />
      )}

      <FieldLabel text="Reporting Manager" />
      <SelectBox
        value={form.reportingManager}
        placeholder="Select the reporting manager's role"
        onPress={() => setSheet('manager')}
        onClear={
          form.reportingManager
            ? () => setForm((f) => ({ ...f, reportingManager: '', reportingManagerRoleId: null }))
            : undefined
        }
        label="Reporting Manager"
      />
    </View>
  );

  const preview = (
    <View style={[styles.card, styles.previewCard]}>
      <Text style={styles.previewCaption} maxFontSizeMultiplier={1.3}>
        PREVIEW — HOW THIS LOOKS IN YOUR LIST
      </Text>
      <View style={styles.previewRow}>
        <View style={styles.roleIcon}>
          <SymbolView name={ROLE_ICONS.work} size={16} tintColor="#fff" />
        </View>
        <View style={styles.flexShrink}>
          <Text style={styles.previewName} maxFontSizeMultiplier={1.4}>
            {form.roleName || 'Untitled Role'}
          </Text>
          <Text style={styles.previewSub} maxFontSizeMultiplier={1.4}>
            {form.department || 'No department'}
            {form.reportingManager ? ` · reports to ${form.reportingManager}` : ''}
          </Text>
        </View>
      </View>
    </View>
  );

  /* ── right column: tabs ── */
  const tabColor = { description: BP_PRIMARY, routines: C_TEAL, kpis: C_PURPLE, capabilities: C_GREEN }[activeTab];
  const tabs: { key: RoleTab; label: string; icon: IconName; color: string; count?: number }[] = [
    { key: 'description', label: 'Description', icon: ROLE_ICONS.description, color: BP_PRIMARY },
    { key: 'routines', label: 'Routines', icon: ROLE_ICONS.repeat, color: C_TEAL, count: selectedRoutines.length },
    { key: 'kpis', label: 'KPIs', icon: ROLE_ICONS.insights, color: C_PURPLE, count: selectedKpis.length },
    { key: 'capabilities', label: 'Capabilities', icon: ROLE_ICONS.bolt, color: C_GREEN, count: selectedCaps.length },
  ];

  const routineGroups = groupRoleRoutines(selectedRoutines, routineCatalog);

  const tabBody =
    activeTab === 'description' ? (
      <View style={{ gap: 12 }}>
        <View>
          <Text style={styles.sectionTitle} maxFontSizeMultiplier={1.3}>
            Role Description & Responsibilities
          </Text>
          <Text style={styles.sectionSub} maxFontSizeMultiplier={1.4}>
            Full rich-text editor for job duties, expectations, and role documentation.
          </Text>
        </View>
        <RichTextEditor
          value={form.description}
          onChange={(description) => setForm((f) => ({ ...f, description }))}
          placeholder="Write a clear job description, key responsibilities, qualifications, and role guidelines here…"
          minHeight={340}
          accessibilityLabel="Role description"
        />
      </View>
    ) : activeTab === 'routines' ? (
      <RoutinesTab
        routineGroups={routineGroups}
        hasRoutines={selectedRoutines.length > 0}
        catalogEmpty={routineItems.length === 0}
        onRemove={toggleRoutine}
        onOpenPicker={() => setSheet('routines')}
        onCreate={onCreateRoutine}
      />
    ) : activeTab === 'kpis' ? (
      <KpisTab
        selectedKpis={selectedKpis}
        kpiWeightTotal={kpiWeightTotal}
        catalogEmpty={kpiCatalog.length === 0}
        setForm={setForm}
        onRemoveKpi={onRemoveKpi}
        onOpenPicker={() => setSheet('kpis')}
        onCreate={onCreateKpi}
      />
    ) : (
      <CapabilitiesTab
        capabilityOptions={capabilityOptions}
        selectedCaps={selectedCaps}
        isOrgOff={isOrgOff}
        setForm={setForm}
      />
    );

  const tabsCard = (
    <View style={[styles.card, styles.tabsCard]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabBar}>
        {tabs.map((t) => {
          const active = activeTab === t.key;
          return (
            <Pressable
              key={t.key}
              onPress={() => onTabChange(t.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[styles.tab, active && { borderBottomColor: tabColor }]}>
              <SymbolView name={t.icon} size={16} tintColor={active ? t.color : '#64748b'} />
              <Text style={[styles.tabText, { color: active ? t.color : '#475569' }]} maxFontSizeMultiplier={1.3}>
                {t.label}
              </Text>
              {t.count !== undefined ? (
                <View style={[styles.tabCount, { backgroundColor: `${t.color}18` }]}>
                  <Text style={[styles.tabCountText, { color: t.color }]} maxFontSizeMultiplier={1.2}>
                    {t.count}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={{ padding: compact ? 14 : 20 }}>{tabBody}</View>
    </View>
  );

  const createWithSubscribe = isCreateMode && canSubscribe;

  return (
    <View>
      {/* back + page title */}
      <View style={styles.titleBlock}>
        <Pressable
          onPress={onCancel}
          accessibilityRole="button"
          style={({ pressed }) => [styles.backChip, pressed && { borderColor: BP_ACCENT }]}>
          <SymbolView name={ICONS.back} size={13} tintColor="#64748b" />
          <Text style={styles.backChipText} maxFontSizeMultiplier={1.3}>
            Back to Roles
          </Text>
        </Pressable>
        <Text style={styles.pageTitle} maxFontSizeMultiplier={1.3} accessibilityRole="header">
          {isCreateMode ? 'Create New Role' : 'Edit Role'}
        </Text>
        <Text style={styles.pageSubtitle} maxFontSizeMultiplier={1.4}>
          {isCreateMode
            ? 'Fill in the basics, then choose the routines & KPIs this role carries.'
            : "Update the role's details, or select/unselect the routines and KPIs applied to it."}
        </Text>
      </View>

      <View style={twoColumns ? styles.columns : styles.stack}>
        <View style={[styles.stack, twoColumns && styles.leftColumn]}>
          {basics}
          {preview}
        </View>
        <View style={twoColumns ? styles.rightColumn : undefined}>{tabsCard}</View>
      </View>

      {/* footer actions */}
      <View style={[styles.card, styles.footer]}>
        <View style={styles.footerText}>
          <Text style={styles.footerNote} maxFontSizeMultiplier={1.4}>
            You can edit routines, KPIs and reporting lines any time after creating this role.
          </Text>
          {createWithSubscribe ? (
            <Text style={styles.footerSubscribe} maxFontSizeMultiplier={1.4}>
              <Text style={styles.bold}>Subscribe</Text> creates the role and opens Agent Configuration with its department
              and capabilities already selected. Nothing is charged here.
            </Text>
          ) : null}
        </View>
        <View style={styles.footerButtons}>
          {onDelete ? <OutlineButton label="Delete" color="#d32f2f" onPress={onDelete} /> : null}
          <OutlineButton label="Cancel" color="#1976d2" onPress={onCancel} />
          {createWithSubscribe ? (
            <OutlineButton label="Create Role" color="#1976d2" onPress={onSave} disabled={saving} />
          ) : (
            <PrimaryButton label={isCreateMode ? 'Create Role' : 'Save Role'} onPress={onSave} loading={saving} />
          )}
          {createWithSubscribe ? (
            <PrimaryButton label="Subscribe" icon={ROLE_ICONS.cart} onPress={onSubscribe} loading={saving} />
          ) : null}
        </View>
      </View>

      {/* pickers */}
      <OptionSheet
        visible={sheet === 'department'}
        title="Department"
        allowCustom
        searchPlaceholder="Search or type a department…"
        options={departments.map((d) => ({ key: d._id, label: d.departmentName }))}
        selected={form.departmentId ? [form.departmentId] : departments.filter((d) => d.departmentName === form.department).map((d) => d._id)}
        emptyText="No departments yet. Add them on the Departments page."
        onToggle={(key) => {
          const d = departments.find((x) => x._id === key);
          changeDepartment(d ? d.departmentName : key, d ? d._id : null);
          setSheet(null);
        }}
        onClose={() => setSheet(null)}
      />
      <OptionSheet
        visible={sheet === 'manager'}
        title="Reporting Manager"
        options={managerOptions.map((r) => ({ key: r._id, label: r.roleName || '' }))}
        selected={form.reportingManagerRoleId ? [form.reportingManagerRoleId] : []}
        emptyText="No other roles yet."
        onToggle={(key) => {
          const r = managerOptions.find((x) => x._id === key);
          setForm((f) => ({ ...f, reportingManager: r?.roleName || '', reportingManagerRoleId: r?._id || null }));
          setSheet(null);
        }}
        onClose={() => setSheet(null)}
      />
      <OptionSheet
        visible={sheet === 'routines'}
        title="Routines"
        multi
        color={C_TEAL}
        searchPlaceholder="Search routines…"
        options={routineOptions.map((o) => {
          const c = routineCatalog.find((r) => r.name === o.name);
          const time =
            c && c.activityType !== 'standard_task' && isKnownRecurrence(c.recurrence)
              ? formatScheduleTime({ time: c.recurrence.time ?? '' })
              : '';
          return { key: o.name, label: o.name, group: o.department || 'General', hint: time };
        })}
        selected={selectedRoutines.map((r) => r.name)}
        emptyText="No routines defined yet."
        onToggle={toggleRoutine}
        onClose={() => setSheet(null)}
      />
      <OptionSheet
        visible={sheet === 'kpis'}
        title="KPIs"
        multi
        color={C_PURPLE}
        searchPlaceholder="Search KPIs…"
        options={kpiOptions.map((o) => ({ key: o.name, label: o.name, group: o.department || 'General' }))}
        selected={selectedKpis.map((k) => k.kpiName)}
        emptyText="No KPI templates defined yet."
        onToggle={toggleKpi}
        onClose={() => setSheet(null)}
      />
    </View>
  );
}
