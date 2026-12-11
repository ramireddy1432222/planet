/**
 * Routine schedules ("recurrence").
 *
 * The web's utils/routineRecurrence.js was not shared, so the recurrence shape
 * here is an assumption: { frequency, daysOfWeek, dayOfMonth, time }. Schedules
 * the server sends in another shape are shown as "Custom schedule" and kept as
 * they are unless the user sets a new one. Replace this file with a port of
 * the web version to match it exactly.
 */

export type Frequency = 'daily' | 'weekly' | 'monthly';

export type Recurrence = {
  frequency: Frequency;
  /** 0 = Sunday … 6 = Saturday (weekly only). */
  daysOfWeek?: number[];
  /** 1–31 (monthly only). */
  dayOfMonth?: number;
  /** 24-hour "HH:mm". */
  time?: string;
};

/** What the schedule dialog edits. */
export type ScheduleForm = {
  name: string;
  frequency: Frequency;
  daysOfWeek: number[];
  dayOfMonth: number;
  time: string;
};

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

const FREQUENCIES: Frequency[] = ['daily', 'weekly', 'monthly'];

/** True when the value looks like a schedule this file understands. */
export function isKnownRecurrence(value: unknown): value is Recurrence {
  return (
    !!value &&
    typeof value === 'object' &&
    FREQUENCIES.includes((value as Recurrence).frequency)
  );
}

export function recurrenceToDialogForm({ name, recurrence }: { name: string; recurrence: unknown }): ScheduleForm {
  const r = isKnownRecurrence(recurrence) ? recurrence : null;
  return {
    name,
    frequency: r?.frequency ?? 'daily',
    daysOfWeek: r?.daysOfWeek?.length ? [...r.daysOfWeek].sort() : [1],
    dayOfMonth: r?.dayOfMonth ?? 1,
    time: r?.time ?? '09:00',
  };
}

export function dialogFormToRecurrence(form: ScheduleForm): Recurrence {
  const base: Recurrence = { frequency: form.frequency, time: form.time };
  if (form.frequency === 'weekly') base.daysOfWeek = [...form.daysOfWeek].sort();
  if (form.frequency === 'monthly') base.dayOfMonth = form.dayOfMonth;
  return base;
}

/** "Every day" · "Every Mon, Wed" · "Monthly on day 5" */
export function formatSchedulePattern(form: Pick<ScheduleForm, 'frequency' | 'daysOfWeek' | 'dayOfMonth'>) {
  switch (form.frequency) {
    case 'daily':
      return 'Every day';
    case 'weekly': {
      const days = [...form.daysOfWeek].sort();
      if (days.join() === '1,2,3,4,5') return 'Every weekday';
      if (days.length === 7) return 'Every day';
      return `Every ${days.map((d) => WEEKDAYS[d]).join(', ')}`;
    }
    case 'monthly':
      return `Monthly on day ${form.dayOfMonth}`;
  }
}

/** "9:00 AM" */
export function formatScheduleTime(form: Pick<ScheduleForm, 'time'>) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(form.time ?? '');
  if (!m) return '';
  const h = Number(m[1]);
  const suffix = h < 12 ? 'AM' : 'PM';
  return `${h % 12 || 12}:${m[2]} ${suffix}`;
}

/** "Every weekday · 9:00 AM", or "Custom schedule" / "" for unknown / no schedule. */
export function formatScheduleLabel(recurrence: unknown) {
  if (!recurrence) return '';
  if (!isKnownRecurrence(recurrence)) return 'Custom schedule';
  const form = recurrenceToDialogForm({ name: '', recurrence });
  const time = formatScheduleTime(form);
  return time ? `${formatSchedulePattern(form)} · ${time}` : formatSchedulePattern(form);
}

/** "HH:mm" with 00–23 / 00–59. */
export function isValidTime(value: string) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  return !!m && Number(m[1]) < 24 && Number(m[2]) < 60;
}
