import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { HEADING, MUTED } from '@/features/admin/departments/departmentShared';
import { SCHEDULE_ACCENT } from '@/features/admin/routines/routineShared';
import {
  WEEKDAYS,
  formatSchedulePattern,
  formatScheduleTime,
  isValidTime,
  type Frequency,
  type ScheduleForm,
} from '@/utils/routineRecurrence';

const FREQ_OPTIONS: { value: Frequency; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

type Props = {
  open: boolean;
  initial: ScheduleForm;
  onClose: () => void;
  onSave: (form: ScheduleForm) => void;
  /** Shown after the routine name, like the web's titleSuffix. */
  titleSuffix?: string;
};

/**
 * Sets how often a routine repeats and at what time. Stands in for the web's
 * RoutineDialog (not shared), so the options here are the basics: daily,
 * weekly on chosen days, or monthly on a day, at a time.
 */
export function RoutineScheduleDialog({ open, initial, onClose, onSave, titleSuffix = 'Schedule' }: Props) {
  const [form, setForm] = useState<ScheduleForm>(initial);
  const [timeError, setTimeError] = useState('');

  // Start from the routine's current schedule every time the dialog opens.
  useEffect(() => {
    if (open) {
      setForm(initial);
      setTimeError('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const set = (patch: Partial<ScheduleForm>) => setForm((f) => ({ ...f, ...patch }));

  const toggleDay = (day: number) =>
    set({
      daysOfWeek: form.daysOfWeek.includes(day)
        ? form.daysOfWeek.filter((d) => d !== day)
        : [...form.daysOfWeek, day],
    });

  const save = () => {
    if (!isValidTime(form.time)) {
      setTimeError('Enter a time as HH:MM, for example 09:30 or 18:00.');
      return;
    }
    if (form.frequency === 'weekly' && form.daysOfWeek.length === 0) {
      setTimeError('Pick at least one day.');
      return;
    }
    onSave({ ...form, time: form.time.trim().padStart(5, '0') });
  };

  const preview = isValidTime(form.time)
    ? `${formatSchedulePattern(form)} · ${formatScheduleTime(form)}`
    : formatSchedulePattern(form);

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close dialog">
          <Pressable style={styles.card} onPress={() => {}} accessibilityViewIsModal>
            <ScrollView keyboardShouldPersistTaps="handled" bounces={false}>
              <View style={styles.header}>
                <View style={styles.headerIcon}>
                  <SymbolView name={{ ios: 'clock', android: 'schedule', web: 'schedule' }} size={18} tintColor="#fff" />
                </View>
                <Text style={styles.title} numberOfLines={2} maxFontSizeMultiplier={1.3} accessibilityRole="header">
                  {form.name ? `${form.name} · ${titleSuffix}` : titleSuffix}
                </Text>
              </View>

              <Text style={styles.label} maxFontSizeMultiplier={1.3}>
                REPEATS
              </Text>
              <View style={styles.segment}>
                {FREQ_OPTIONS.map((opt) => {
                  const active = form.frequency === opt.value;
                  return (
                    <Pressable
                      key={opt.value}
                      onPress={() => set({ frequency: opt.value })}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: active }}
                      style={[styles.segmentItem, active && styles.segmentItemActive]}>
                      <Text style={[styles.segmentText, active && styles.segmentTextActive]} maxFontSizeMultiplier={1.3}>
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {form.frequency === 'weekly' ? (
                <>
                  <Text style={styles.label} maxFontSizeMultiplier={1.3}>
                    ON
                  </Text>
                  <View style={styles.days}>
                    {WEEKDAYS.map((day, index) => {
                      const active = form.daysOfWeek.includes(index);
                      return (
                        <Pressable
                          key={day}
                          onPress={() => toggleDay(index)}
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked: active }}
                          accessibilityLabel={day}
                          style={[styles.day, active && styles.dayActive]}>
                          <Text style={[styles.dayText, active && styles.dayTextActive]} maxFontSizeMultiplier={1.2}>
                            {day.slice(0, 2)}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </>
              ) : null}

              {form.frequency === 'monthly' ? (
                <>
                  <Text style={styles.label} maxFontSizeMultiplier={1.3}>
                    DAY OF THE MONTH
                  </Text>
                  <View style={styles.stepper}>
                    <StepButton
                      label="−"
                      onPress={() => set({ dayOfMonth: Math.max(1, form.dayOfMonth - 1) })}
                      accessibilityLabel="Earlier day"
                    />
                    <Text style={styles.stepValue} maxFontSizeMultiplier={1.3}>
                      {form.dayOfMonth}
                    </Text>
                    <StepButton
                      label="+"
                      onPress={() => set({ dayOfMonth: Math.min(31, form.dayOfMonth + 1) })}
                      accessibilityLabel="Later day"
                    />
                  </View>
                </>
              ) : null}

              <Text style={styles.label} maxFontSizeMultiplier={1.3}>
                TIME (24-HOUR)
              </Text>
              <TextInput
                value={form.time}
                onChangeText={(time) => {
                  set({ time: time.replace(/[^\d:]/g, '').slice(0, 5) });
                  setTimeError('');
                }}
                placeholder="09:30"
                placeholderTextColor={MUTED}
                keyboardType="numbers-and-punctuation"
                maxLength={5}
                style={[styles.timeInput, timeError ? styles.timeInputError : null]}
                maxFontSizeMultiplier={1.4}
                accessibilityLabel="Time, 24-hour, as hours colon minutes"
              />
              {timeError ? (
                <Text style={styles.error} maxFontSizeMultiplier={1.4}>
                  {timeError}
                </Text>
              ) : null}

              <View style={styles.preview}>
                <SymbolView name={{ ios: 'clock', android: 'access_time', web: 'access_time' }} size={16} tintColor={SCHEDULE_ACCENT} />
                <Text style={styles.previewText} maxFontSizeMultiplier={1.4}>
                  {preview}
                </Text>
              </View>

              <View style={styles.actions}>
                <Pressable
                  onPress={onClose}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.button, pressed && styles.cancelPressed]}>
                  <Text style={styles.cancelText} maxFontSizeMultiplier={1.3}>
                    Cancel
                  </Text>
                </Pressable>
                <Pressable
                  onPress={save}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.button, styles.saveButton, pressed && styles.savePressed]}>
                  <Text style={styles.saveText} maxFontSizeMultiplier={1.3}>
                    Save schedule
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function StepButton({ label, onPress, accessibilityLabel }: { label: string; onPress: () => void; accessibilityLabel: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.stepButton, pressed && styles.stepButtonPressed]}>
      <Text style={styles.stepButtonText} maxFontSizeMultiplier={1.2}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    maxHeight: '90%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    boxShadow: '0px 11px 15px -7px rgba(0,0,0,0.2), 0px 24px 38px 3px rgba(0,0,0,0.14)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 18,
  },
  headerIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: SCHEDULE_ACCENT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: HEADING,
  },
  label: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: '#64748b',
    marginBottom: 8,
    marginTop: 4,
  },
  segment: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.12)',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16,
  },
  segmentItem: {
    flex: 1,
    minHeight: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentItemActive: {
    backgroundColor: `${SCHEDULE_ACCENT}18`,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(0,0,0,0.6)',
  },
  segmentTextActive: {
    color: SCHEDULE_ACCENT,
    fontWeight: '700',
  },
  days: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 16,
  },
  day: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayActive: {
    backgroundColor: SCHEDULE_ACCENT,
    borderColor: SCHEDULE_ACCENT,
  },
  dayText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(0,0,0,0.7)',
  },
  dayTextActive: {
    color: '#fff',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  stepButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepButtonPressed: {
    backgroundColor: 'rgba(0,0,0,0.04)',
  },
  stepButtonText: {
    fontSize: 20,
    color: HEADING,
  },
  stepValue: {
    minWidth: 28,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    color: HEADING,
  },
  timeInput: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.23)',
    borderRadius: 8,
    paddingHorizontal: 14,
    fontSize: 18,
    color: HEADING,
    letterSpacing: 1,
  },
  timeInputError: {
    borderColor: '#d32f2f',
  },
  error: {
    marginTop: 6,
    fontSize: 12.5,
    color: '#d32f2f',
  },
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    padding: 12,
    borderRadius: 10,
    backgroundColor: `${SCHEDULE_ACCENT}0F`,
    borderWidth: 1,
    borderColor: `${SCHEDULE_ACCENT}26`,
  },
  previewText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: SCHEDULE_ACCENT,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 20,
  },
  button: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelPressed: {
    backgroundColor: 'rgba(25,118,210,0.08)',
  },
  cancelText: {
    color: '#1976d2',
    fontSize: 14,
    fontWeight: '500',
  },
  saveButton: {
    backgroundColor: SCHEDULE_ACCENT,
    paddingHorizontal: 18,
  },
  savePressed: {
    opacity: 0.85,
  },
  saveText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
});
