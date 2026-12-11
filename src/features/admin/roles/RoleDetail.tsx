import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { htmlToText } from '@/components/RichTextEditor';
import { SmallButton } from '@/components/SmallButton';
import {
  BP_PRIMARY,
  DEPT_ACCENT,
  ICONS,
  SourceBadge,
  tint,
  type IconName,
} from '@/features/admin/departments/departmentShared';
import {
  C_GREEN,
  C_PURPLE,
  C_TEAL,
  HEAD_ACCENT,
  ROLE_ICONS,
  ROUTINE_GROUP_LOOK,
  SCHEDULE_ACCENT,
  groupRoleRoutines,
  roleKpiScheduleLabel,
  type RoleRecord,
} from '@/features/admin/roles/roleShared';
import { styles } from '@/features/admin/roles/rolesStyles';
import type { Routine } from '@/features/admin/routines/routineShared';

type Props = {
  role: RoleRecord;
  isMobile: boolean;
  showHeadToggle: boolean;
  holders: { userName?: string; email?: string }[] | null;
  routineCatalog: Routine[];
  isOrgOff: (name: string) => boolean;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

/** Detail panel of one role: chips, head holders, description, routines by schedule, KPIs, capabilities. */
export function RoleDetail({
  role,
  isMobile,
  showHeadToggle,
  holders,
  routineCatalog,
  isOrgOff,
  onBack,
  onEdit,
  onDelete,
}: Props) {
  const routineGroups = groupRoleRoutines(role.routines, routineCatalog);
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
            <SymbolView name={ROLE_ICONS.work} size={20} tintColor="#fff" />
          </View>
          <View style={styles.flexShrink}>
            <View style={styles.detailNameRow}>
              <Text style={styles.detailName} maxFontSizeMultiplier={1.3}>
                {role.roleName}
              </Text>
              {role.source ? <SourceBadge source={role.source} /> : null}
            </View>
            <Text style={styles.detailSub} maxFontSizeMultiplier={1.4}>
              {role.source === 'master' ? 'Copied from the master template · editable' : 'Added by you'}
            </Text>
          </View>
        </View>
        <View style={styles.detailActions}>
          <SmallButton icon={ICONS.edit} label="Edit" onPress={onEdit} />
          <SmallButton icon={ICONS.delete} label="Delete" color="#d32f2f" onPress={onDelete} />
        </View>
      </View>

      <View style={styles.chipRow}>
        {role.department ? (
          <InfoChip icon={ICONS.apartment} label={role.department} color={DEPT_ACCENT} background="#dbeafe" />
        ) : null}
        {role.reportingManager ? (
          <InfoChip
            icon={ROLE_ICONS.tree}
            label={`Reports to ${role.reportingManager}`}
            color="#15803d"
            background="#dcfce7"
          />
        ) : null}
        {showHeadToggle && role.isDepartmentHead ? (
          <InfoChip
            icon={ROLE_ICONS.premium}
            label={`Head of ${role.department}`}
            color={HEAD_ACCENT}
            background={tint(HEAD_ACCENT, '18')}
          />
        ) : null}
      </View>

      {showHeadToggle && role.isDepartmentHead && holders ? (
        holders.length ? (
          <Text style={styles.holders} maxFontSizeMultiplier={1.4}>
            Held by: {holders.map((h) => h.userName || h.email).join(', ')}
          </Text>
        ) : (
          <View style={styles.warningBox}>
            <SymbolView name={ROLE_ICONS.warning} size={16} tintColor="#b45309" />
            <Text style={styles.warningText} maxFontSizeMultiplier={1.4}>
              Nobody holds this role yet, so no one can manage {role.department}&apos;s templates.
            </Text>
          </View>
        )
      ) : null}

      <View style={styles.divider} />

      {role.description ? (
        <Section icon={ROLE_ICONS.description} label="Description" color={BP_PRIMARY}>
          <Text style={styles.detailBody} maxFontSizeMultiplier={1.4}>
            {htmlToText(role.description)}
          </Text>
        </Section>
      ) : null}

      <Section
        icon={ROLE_ICONS.repeat}
        label="Routines"
        color={C_TEAL}
        count={role.routines?.length || 0}
        empty={!role.routines?.length && 'No routines assigned.'}>
        <View style={styles.groups}>
          {routineGroups.map((g, i) => {
            const unscheduled = g.key === 'standard' || g.key === 'none';
            return (
              <View key={g.key} style={[styles.routineGroup, i > 0 && styles.routineGroupDivider]}>
                <View style={styles.routineGroupHead}>
                  <View style={[styles.groupBadge, { backgroundColor: g.color }]}>
                    <SymbolView name={g.icon} size={16} tintColor="#fff" />
                  </View>
                  <View>
                    <Text style={styles.groupLabel} maxFontSizeMultiplier={1.3}>
                      {g.label}
                    </Text>
                    <Text style={styles.groupCount} maxFontSizeMultiplier={1.3}>
                      {g.items.length} {g.items.length === 1 ? 'activity' : 'activities'}
                    </Text>
                  </View>
                </View>
                <View style={styles.routineCards}>
                  {g.items.map(({ routine, catalogEntry, time, detail }) => {
                    const look = ROUTINE_GROUP_LOOK[g.key];
                    const open = catalogEntry
                      ? () =>
                          router.navigate({ pathname: '/admin-dashboard/routines', params: { view: catalogEntry.id } })
                      : undefined;
                    return (
                      <Pressable
                        key={routine.adminRoutineId || routine.name}
                        onPress={open}
                        disabled={!open}
                        accessibilityRole={open ? 'button' : undefined}
                        accessibilityHint={open ? 'Opens the routine' : 'No longer in the routines list'}
                        style={({ pressed }) => [
                          styles.routineCard,
                          { borderColor: tint(look.color, '26') },
                          pressed && { borderColor: tint(look.color, '66') },
                        ]}>
                        <View style={[styles.routineCardBar, { backgroundColor: look.color }]} />
                        <Text style={styles.routineCardName} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                          {routine.name}
                        </Text>
                        <View style={styles.routineCardMeta}>
                          {unscheduled ? (
                            <Text style={[styles.metaText, { color: look.color }]} maxFontSizeMultiplier={1.2}>
                              {g.key === 'standard' ? 'Standard task · SOP' : 'No schedule'}
                            </Text>
                          ) : time ? (
                            <View style={styles.timeRow}>
                              <SymbolView name={ROLE_ICONS.clock} size={13} tintColor={SCHEDULE_ACCENT} />
                              <Text style={[styles.metaText, { color: SCHEDULE_ACCENT }]} maxFontSizeMultiplier={1.2}>
                                {time}
                              </Text>
                            </View>
                          ) : (
                            <View style={styles.noTime}>
                              <SymbolView name={ROLE_ICONS.warning} size={12} tintColor="#b45309" />
                              <Text style={[styles.metaText, { color: '#b45309' }]} maxFontSizeMultiplier={1.2}>
                                No set time
                              </Text>
                            </View>
                          )}
                          {detail ? (
                            <View style={[styles.detailPill, { backgroundColor: tint(look.color, '12') }]}>
                              <Text style={[styles.metaText, { color: look.color }]} maxFontSizeMultiplier={1.2}>
                                {detail}
                              </Text>
                            </View>
                          ) : null}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </View>
      </Section>

      <Section
        icon={ROLE_ICONS.insights}
        label="KPIs"
        color={C_PURPLE}
        count={role.kpiTemplates?.length || 0}
        empty={!role.kpiTemplates?.length && 'No KPIs assigned.'}>
        <View style={styles.chipWrap}>
          {role.kpiTemplates?.map((k) => (
            <Pill
              key={k.kpiName}
              color={C_PURPLE}
              label={[k.kpiName, roleKpiScheduleLabel(k), Number(k.weightage) > 0 && `Weight ${Number(k.weightage)}%`]
                .filter(Boolean)
                .join(' · ')}
            />
          ))}
        </View>
      </Section>

      <Section
        icon={ROLE_ICONS.bolt}
        label="Capabilities"
        color={C_GREEN}
        count={role.capabilities?.length || 0}
        empty={!role.capabilities?.length && 'No capabilities assigned.'}>
        <View style={styles.chipWrap}>
          {role.capabilities
            ?.filter((c) => c.enabled !== false)
            .map((c) =>
              isOrgOff(c.name) ? (
                <Pill
                  key={c.name}
                  color="#dc2626"
                  background="#fef2f2"
                  label={`${c.name} · Off for organization`}
                  strike
                />
              ) : (
                <Pill key={c.name} color={C_GREEN} label={c.name} />
              ),
            )}
        </View>
      </Section>
    </View>
  );
}

/* ─── small pieces ─── */

/** Detail-panel section card: icon + label + count header, tinted background. */
function Section({
  icon,
  label,
  color,
  count,
  empty,
  children,
}: {
  icon: IconName;
  label: string;
  color: string;
  count?: number;
  empty?: string | false;
  children?: ReactNode;
}) {
  return (
    <View style={[styles.section, { backgroundColor: tint(color, '0A'), borderColor: tint(color, '20') }]}>
      <View style={styles.sectionHead}>
        <View style={[styles.sectionIcon, { backgroundColor: tint(color, '1A') }]}>
          <SymbolView name={icon} size={14} tintColor={color} />
        </View>
        <Text style={styles.sectionLabel} maxFontSizeMultiplier={1.3}>
          {label}
        </Text>
        {count !== undefined ? (
          <View style={[styles.countChip, { backgroundColor: tint(color, '18') }]}>
            <Text style={[styles.countChipText, { color }]} maxFontSizeMultiplier={1.2}>
              {count}
            </Text>
          </View>
        ) : null}
      </View>
      {empty ? (
        <Text style={styles.sectionEmpty} maxFontSizeMultiplier={1.4}>
          {empty}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

function InfoChip({
  icon,
  label,
  color,
  background,
}: {
  icon: IconName;
  label: string;
  color: string;
  background: string;
}) {
  return (
    <View style={[styles.infoChip, { backgroundColor: background }]}>
      <SymbolView name={icon} size={12} tintColor={color} />
      <Text style={[styles.infoChipText, { color }]} numberOfLines={1} maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
    </View>
  );
}

function Pill({
  label,
  color,
  background,
  strike,
}: {
  label: string;
  color: string;
  background?: string;
  strike?: boolean;
}) {
  return (
    <View style={[styles.pill, { backgroundColor: background ?? tint(color, '14') }]}>
      <Text
        style={[styles.pillText, { color }, strike && { textDecorationLine: 'line-through' }]}
        maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
    </View>
  );
}
