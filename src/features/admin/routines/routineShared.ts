import type { IconName } from '@/features/admin/departments/departmentShared';
import type { Recurrence } from '@/utils/routineRecurrence';

/*
 * Design tokens. The web takes these from components/routines/RoutinesMasterDetail,
 * which was not shared: ROUTINE_ACCENT is the module's teal (its "Add" button
 * darkens to #0e7490), SCHEDULE_ACCENT is an assumption.
 */
export const ROUTINE_ACCENT = '#0891b2';
export const ROUTINE_ACCENT_DARK = '#0e7490';
export const SCHEDULE_ACCENT = '#7c3aed';
export const PROCEDURE_ACCENT = '#d97706';
export const ROLES_ACCENT = '#ea580c';

export type ActivityType = 'routine' | 'standard_task';

export type Routine = {
  id: string;
  name: string;
  department: string;
  source: 'master' | 'user';
  recurrence: Recurrence | Record<string, unknown> | null;
  activityType: ActivityType;
  procedure: string;
};

/** A role from GET /admin/roles (only the fields this page uses). */
export type Role = {
  _id: string;
  roleName?: string;
  name?: string;
  routines?: { adminRoutineId?: string; name?: string }[];
};

export const roleLabel = (role: Role) => role.roleName || role.name || 'Unnamed role';

export const ROUTINE_API = {
  list: '/admin/routines',
  bulk: '/admin/routines/bulk',
  item: (id: string) => `/admin/routines/${id}`,
  roles: '/admin/roles',
  departments: '/admin/tenant-departments',
};

export const activityIcon = (type: ActivityType): IconName =>
  type === 'standard_task'
    ? { ios: 'checklist', android: 'checklist', web: 'checklist' }
    : { ios: 'calendar.badge.clock', android: 'event_repeat', web: 'event_repeat' };

export const activityLabel = (type: ActivityType) => (type === 'standard_task' ? 'Standard Operation' : 'Routine');

/** Server row → page row, the same mapping as the web. */
export function toRoutine(row: Record<string, unknown>): Routine {
  const procedure = typeof row.procedure === 'string' ? row.procedure : '';
  const recurrence = (row.recurrence as Routine['recurrence']) || null;
  return {
    id: String(row._id ?? ''),
    name: typeof row.name === 'string' ? row.name : '',
    department: typeof row.department === 'string' ? row.department : '',
    source: row.source === 'master' ? 'master' : 'user',
    recurrence,
    activityType:
      (row.activityType as ActivityType) || (procedure && !recurrence ? 'standard_task' : 'routine'),
    procedure,
  };
}

/** Ids of the roles that already carry this routine (matched by id, or by name for older entries). */
export function rolesWithRoutine(roles: Role[], routine: Routine) {
  const rName = routine.name.trim().toLowerCase();
  return roles
    .filter((role) =>
      (role.routines || []).some(
        (r) =>
          (r.adminRoutineId && String(r.adminRoutineId) === routine.id) ||
          (r.name || '').trim().toLowerCase() === rName,
      ),
    )
    .map((role) => role._id);
}

/** A routine row after an update: the server's saved values, falling back to what was sent. */
export function applySavedRoutine(
  row: Routine,
  saved: Record<string, unknown>,
  sent: Pick<Routine, 'name' | 'department' | 'activityType' | 'procedure' | 'recurrence'>,
): Routine {
  return {
    ...row,
    name: (saved.name as string) ?? sent.name,
    department: (saved.department as string) ?? sent.department,
    activityType: (saved.activityType as ActivityType) ?? sent.activityType,
    procedure: (saved.procedure as string) ?? sent.procedure,
    recurrence: (saved.recurrence as Routine['recurrence']) ?? sent.recurrence,
  };
}

/** Routines grouped by department, departments A–Z, "No department" last. */
export function groupByDept(routines: Routine[]): [string, Routine[]][] {
  const groups = new Map<string, Routine[]>();
  for (const r of routines) {
    const key = r.department.trim() || 'No department';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => (a === 'No department' ? 1 : b === 'No department' ? -1 : a.localeCompare(b)))
    .map(([dept, list]) => [dept, list.sort((x, y) => x.name.localeCompare(y.name))]);
}

/**
 * Shown only while the server address (EXPO_PUBLIC_API_URL) is not set, so the
 * page can be seen without a backend. These are example rows, not real data —
 * the server's routines replace them once it is connected. Changes made in
 * this mode stay on the phone and are not saved.
 */
export const OFFLINE_ROUTINES: Routine[] = [
  {
    id: 'offline-r1',
    name: 'Reconcile ledgers',
    department: 'Accounts',
    source: 'master',
    recurrence: { frequency: 'monthly', dayOfMonth: 1, time: '10:00' },
    activityType: 'routine',
    procedure: '',
  },
  {
    id: 'offline-r2',
    name: 'Weekly standup',
    department: 'Technology and Science',
    source: 'user',
    recurrence: { frequency: 'weekly', daysOfWeek: [1], time: '09:30' },
    activityType: 'routine',
    procedure: '',
  },
  {
    id: 'offline-r3',
    name: 'Daily sales report',
    department: 'Sales',
    source: 'master',
    recurrence: { frequency: 'daily', time: '18:00' },
    activityType: 'routine',
    procedure: '',
  },
  {
    id: 'offline-r4',
    name: 'Onboard a new employee',
    department: 'Human Resources',
    source: 'user',
    recurrence: null,
    activityType: 'standard_task',
    procedure: '1. Create accounts\n2. Share the handbook\n3. Assign a buddy',
  },
];

export const OFFLINE_NOTE = 'Not saved to the server: the server address is not set yet';
