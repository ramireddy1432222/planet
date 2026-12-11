import { SymbolView } from 'expo-symbols';
import { Text, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { htmlToText } from '@/components/RichTextEditor';
import { SmallButton } from '@/components/SmallButton';
import { DEPT_ACCENT, DetailField, ICONS, SourceBadge } from '@/features/admin/departments/departmentShared';
import {
  PROCEDURE_ACCENT,
  SCHEDULE_ACCENT,
  activityIcon,
  activityLabel,
  type Routine,
} from '@/features/admin/routines/routineShared';
import { styles } from '@/features/admin/routines/routinesStyles';
import {
  formatSchedulePattern,
  formatScheduleTime,
  isKnownRecurrence,
  recurrenceToDialogForm,
} from '@/utils/routineRecurrence';

/** Read-only view of one routine / standard operation, with Edit and Delete. */
export function RoutineDetail({
  routine,
  isMobile,
  onBack,
  onEdit,
  onDelete,
}: {
  routine: Routine;
  isMobile: boolean;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const viewForm =
    routine.recurrence && isKnownRecurrence(routine.recurrence)
      ? recurrenceToDialogForm({ name: routine.name, recurrence: routine.recurrence })
      : null;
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
            <SymbolView name={activityIcon(routine.activityType)} size={20} tintColor="#fff" />
          </View>
          <View style={styles.flexShrink}>
            <View style={styles.detailNameRow}>
              <Text style={styles.detailName} maxFontSizeMultiplier={1.3}>
                {routine.name}
              </Text>
              <SourceBadge source={routine.source === 'master' ? 'master' : 'admin'} />
            </View>
            <Text style={styles.detailSub} maxFontSizeMultiplier={1.4}>
              {activityLabel(routine.activityType)} ·{' '}
              {routine.source === 'master' ? 'Copied from the master template · editable' : 'Added by you'}
            </Text>
          </View>
        </View>
        <View style={styles.detailActions}>
          <SmallButton icon={ICONS.edit} label="Edit" onPress={onEdit} />
          <SmallButton icon={ICONS.delete} label="Delete" color="#d32f2f" onPress={onDelete} />
        </View>
      </View>

      {routine.department ? (
        <View style={styles.chipRow}>
          <View style={styles.deptChip}>
            <SymbolView name={ICONS.apartment} size={12} tintColor={DEPT_ACCENT} />
            <Text style={styles.deptChipText} maxFontSizeMultiplier={1.3}>
              {routine.department}
            </Text>
          </View>
        </View>
      ) : null}

      <View style={styles.divider} />

      {routine.activityType === 'routine' ? (
        <DetailField
          icon={{ ios: 'clock', android: 'schedule', web: 'schedule' }}
          label="Schedule"
          color={SCHEDULE_ACCENT}
          empty={!routine.recurrence && 'No schedule set.'}>
          {viewForm ? (
            <View style={styles.scheduleRows}>
              <Text style={styles.detailBody} maxFontSizeMultiplier={1.4}>
                {formatSchedulePattern(viewForm)}
              </Text>
              {formatScheduleTime(viewForm) ? (
                <View style={styles.timeRow}>
                  <SymbolView
                    name={{ ios: 'clock', android: 'access_time', web: 'access_time' }}
                    size={14}
                    tintColor={SCHEDULE_ACCENT}
                  />
                  <Text style={styles.detailBody} maxFontSizeMultiplier={1.4}>
                    {formatScheduleTime(viewForm)}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : (
            <Text style={styles.detailBody} maxFontSizeMultiplier={1.4}>
              Custom schedule
            </Text>
          )}
        </DetailField>
      ) : null}

      <DetailField
        icon={ICONS.flag}
        label="Procedure"
        color={PROCEDURE_ACCENT}
        empty={!routine.procedure && 'No procedure set.'}>
        <Text style={styles.detailBody} maxFontSizeMultiplier={1.4}>
          {htmlToText(routine.procedure)}
        </Text>
      </DetailField>
    </View>
  );
}
