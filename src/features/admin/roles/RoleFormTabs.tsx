import { Switch, Text, TextInput, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { MUTED } from '@/features/admin/departments/departmentShared';
import type { RoleFormState } from '@/features/admin/roles/RoleForm';
import { LinkButton, RemovableChip, SearchBox } from '@/features/admin/roles/roleFormParts';
import { styles } from '@/features/admin/roles/roleFormStyles';
import {
  C_GREEN,
  C_PURPLE,
  C_TEAL,
  SCHEDULE_ACCENT,
  distributeWeightsEvenly,
  roleKpiScheduleLabel,
  type CatalogItem,
  type RoleCapability,
  type RoleKpi,
  groupRoleRoutines,
} from '@/features/admin/roles/roleShared';

type SetForm = (update: (f: RoleFormState) => RoleFormState) => void;

/** Routines tab: the role's routines as chips (with schedule), a picker and "Create new routine". */
export function RoutinesTab({
  routineGroups,
  hasRoutines,
  catalogEmpty,
  onRemove,
  onOpenPicker,
  onCreate,
}: {
  routineGroups: ReturnType<typeof groupRoleRoutines>;
  hasRoutines: boolean;
  catalogEmpty: boolean;
  onRemove: (name: string) => void;
  onOpenPicker: () => void;
  onCreate: () => void;
}) {
  return (
    <View>
      {hasRoutines ? (
        <View style={styles.chips}>
          {routineGroups.flatMap((g) =>
            g.items.map(({ routine, time }) => {
              const scheduled = g.key !== 'standard' && g.key !== 'none';
              return (
                <RemovableChip key={routine.name} color={C_TEAL} onRemove={() => onRemove(routine.name)} label={routine.name}>
                  <Text style={[styles.chipExtra, { color: SCHEDULE_ACCENT }]} maxFontSizeMultiplier={1.2}>
                    {g.label}
                  </Text>
                  {scheduled ? (
                    <Text
                      style={[styles.chipExtra, { color: time ? SCHEDULE_ACCENT : MUTED, fontWeight: '600' }]}
                      maxFontSizeMultiplier={1.2}>
                      · {time || 'No set time'}
                    </Text>
                  ) : null}
                </RemovableChip>
              );
            }),
          )}
        </View>
      ) : null}
      <SearchBox
        text={catalogEmpty ? 'No routines defined yet' : 'Search routines…'}
        onPress={onOpenPicker}
      />
      <LinkButton text="Create new routine" color={C_TEAL} onPress={onCreate} />
    </View>
  );
}

/** KPIs tab: chips, default weights (must total 100% or less), a picker and "Create new KPI". */
export function KpisTab({
  selectedKpis,
  kpiWeightTotal,
  catalogEmpty,
  setForm,
  onRemoveKpi,
  onOpenPicker,
  onCreate,
}: {
  selectedKpis: RoleKpi[];
  kpiWeightTotal: number;
  catalogEmpty: boolean;
  setForm: SetForm;
  onRemoveKpi: (name: string) => void;
  onOpenPicker: () => void;
  onCreate: () => void;
}) {
  const setKpiWeight = (kpiName: string, val: string) => {
    const digits = val.replace(/[^0-9]/g, '');
    const weightage: number | '' = digits === '' ? '' : Math.max(0, Math.min(100, Number(digits)));
    setForm((f) => ({ ...f, kpiTemplates: f.kpiTemplates.map((k) => (k.kpiName === kpiName ? { ...k, weightage } : k)) }));
  };

  const distributeKpiWeights = () => {
    const even = distributeWeightsEvenly(selectedKpis.map((k) => k.kpiName));
    setForm((f) => ({
      ...f,
      kpiTemplates: f.kpiTemplates.map((k) => (even[k.kpiName] !== undefined ? { ...k, weightage: even[k.kpiName] } : k)),
    }));
  };

  return (
    <View>
      {selectedKpis.length ? (
        <View style={styles.chips}>
          {selectedKpis.map((k) => {
            const label = roleKpiScheduleLabel(k);
            return (
              <RemovableChip
                key={k.kpiName}
                color={label ? C_PURPLE : '#92400E'}
                background={label ? `${C_PURPLE}18` : '#FEF3C7'}
                label={`${k.kpiName} · ${label || 'Set targets'}`}
                onRemove={() => onRemoveKpi(k.kpiName)}
              />
            );
          })}
        </View>
      ) : null}
      {selectedKpis.length ? (
        <View style={styles.weightsBox}>
          <View style={styles.weightsHead}>
            <Text style={styles.weightsTitle} maxFontSizeMultiplier={1.3}>
              KPI weights
            </Text>
            <View
              style={[
                styles.totalPill,
                {
                  backgroundColor: kpiWeightTotal > 100 ? '#FEE2E2' : kpiWeightTotal === 100 ? '#DCFCE7' : '#FEF3C7',
                },
              ]}>
              <Text
                style={[
                  styles.totalPillText,
                  { color: kpiWeightTotal > 100 ? '#B91C1C' : kpiWeightTotal === 100 ? '#15803D' : '#92400E' },
                ]}
                maxFontSizeMultiplier={1.2}>
                {kpiWeightTotal}% of 100%
              </Text>
            </View>
            <Pressable onPress={distributeKpiWeights} accessibilityRole="button" hitSlop={6} style={styles.marginLeftAuto}>
              <Text style={[styles.linkText, { color: C_PURPLE, fontSize: 12.5 }]} maxFontSizeMultiplier={1.3}>
                Distribute evenly
              </Text>
            </Pressable>
          </View>
          <Text style={[styles.weightsHelp, kpiWeightTotal > 100 && { color: '#B91C1C' }]} maxFontSizeMultiplier={1.4}>
            {kpiWeightTotal > 100
              ? `Reduce the weights by ${kpiWeightTotal - 100}% to save this role.`
              : 'These weights are fixed for members of this role; managers share out only what is left. Leave a KPI blank to let the manager decide.'}
          </Text>
          {selectedKpis.map((k) => (
            <View key={k.kpiName} style={styles.weightRow}>
              <Text style={styles.weightName} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                {k.kpiName}
              </Text>
              <View style={styles.weightInputWrap}>
                <TextInput
                  value={k.weightage === undefined || k.weightage === '' ? '' : String(k.weightage)}
                  onChangeText={(v) => setKpiWeight(k.kpiName, v)}
                  placeholder="0"
                  placeholderTextColor="#94a3b8"
                  keyboardType="number-pad"
                  maxLength={3}
                  maxFontSizeMultiplier={1.3}
                  accessibilityLabel={`Weight for ${k.kpiName}`}
                  style={styles.weightInput}
                />
                <Text style={styles.percent}>%</Text>
              </View>
            </View>
          ))}
        </View>
      ) : null}
      <SearchBox
        text={catalogEmpty ? 'No KPI templates defined yet' : 'Search KPIs…'}
        onPress={onOpenPicker}
      />
      <LinkButton text="Create new KPI" color={C_PURPLE} onPress={onCreate} />
    </View>
  );
}

/** Capabilities tab: an On / Off switch per capability (locked when switched off for the whole organization). */
export function CapabilitiesTab({
  capabilityOptions,
  selectedCaps,
  isOrgOff,
  setForm,
}: {
  capabilityOptions: CatalogItem[];
  selectedCaps: RoleCapability[];
  isOrgOff: (name: string) => boolean;
  setForm: SetForm;
}) {
  const setCapability = (option: CatalogItem, on: boolean) =>
    setForm((f) => ({
      ...f,
      capabilities: on
        ? [...f.capabilities.filter((c) => c.name !== option.name), { name: option.name, department: option.department || '' }]
        : f.capabilities.filter((c) => c.name !== option.name),
    }));

  return (
    <View>
      <Text style={styles.capHelp} maxFontSizeMultiplier={1.4}>
        Turn a capability On to give it to this role, Off to stop it for everyone in this role.
      </Text>
      {capabilityOptions.length === 0 ? (
        <Text style={styles.capEmpty} maxFontSizeMultiplier={1.4}>
          No capabilities yet. Capabilities are managed from the Capabilities page.
        </Text>
      ) : (
        <View style={styles.capList}>
          {capabilityOptions.map((option, i) => {
            const onRole = selectedCaps.some((c) => c.name === option.name);
            const orgOff = isOrgOff(option.name);
            const on = onRole && !orgOff;
            return (
              <View key={option.name} style={[styles.capRow, i < capabilityOptions.length - 1 && styles.capRowDivider]}>
                <Text style={[styles.capName, { color: on ? '#0f172a' : MUTED }]} maxFontSizeMultiplier={1.3}>
                  {option.name}
                </Text>
                {orgOff ? (
                  <View style={styles.orgOffBadge}>
                    <Text style={styles.orgOffText} maxFontSizeMultiplier={1.2}>
                      Off for organization
                    </Text>
                  </View>
                ) : null}
                <Text style={[styles.capState, { color: on ? C_GREEN : '#dc2626' }]} maxFontSizeMultiplier={1.2}>
                  {on ? 'On' : 'Off'}
                </Text>
                <Switch
                  value={on}
                  disabled={orgOff}
                  onValueChange={(v) => setCapability(option, v)}
                  trackColor={{ true: `${C_GREEN}99`, false: '#cbd5e1' }}
                  thumbColor={on ? C_GREEN : '#f8fafc'}
                  accessibilityLabel={`${option.name}${orgOff ? ', turned off for everyone in Organization Profile' : ''}`}
                />
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}
