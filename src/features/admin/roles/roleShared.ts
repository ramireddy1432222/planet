import type { IconName } from '@/features/admin/departments/departmentShared';
import type { Routine } from '@/features/admin/routines/routineShared';
import {
  WEEKDAYS,
  formatScheduleTime,
  isKnownRecurrence,
  recurrenceToDialogForm,
} from '@/utils/routineRecurrence';

/* ─── design tokens (the web's RolesPage) ─── */
export const ROLE_ACCENT = '#ea580c';
export const ROLE_ACCENT_DARK = '#c2410c';
export const C_TEAL = '#0891b2';
export const C_PURPLE = '#7c3aed';
export const C_GREEN = '#16a34a';
export const HEAD_ACCENT = '#b45309';
export const SCHEDULE_ACCENT = '#d97706';

const icon = (ios: string, android: string) => ({ ios, android, web: android }) as IconName;

export const ROLE_ICONS = {
  work: icon('briefcase.fill', 'work'),
  tree: icon('point.3.connected.trianglepath.dotted', 'account_tree'),
  repeat: icon('calendar.badge.clock', 'event_repeat'),
  insights: icon('chart.line.uptrend.xyaxis', 'insights'),
  bolt: icon('bolt', 'bolt'),
  description: icon('doc.text', 'description'),
  premium: icon('rosette', 'workspace_premium'),
  cart: icon('cart', 'shopping_cart_checkout'),
  clock: icon('clock', 'access_time'),
  warning: icon('exclamationmark.triangle', 'warning'),
};

/* ─── types ─── */

/** A routine as stored on a role. */
export type RoleRoutine = {
  adminRoutineId?: string | null;
  name: string;
  department?: string;
  procedure?: string;
  performedBy?: string;
  activityType?: string;
  notes?: string;
  dueDate?: string;
};

/** A KPI as stored on a role (targets/schedule fields are kept as they come). */
export type RoleKpi = {
  kpiName: string;
  noOfDaysForKPITargets?: number;
  acceptable?: number;
  required?: number;
  target?: number;
  weightage?: number | '';
  period?: string;
  periodTargets?: { acceptable?: number; required?: number; target?: number };
  [key: string]: unknown;
};

export type RoleCapability = { name: string; department?: string; enabled?: boolean };

export type RoleRecord = {
  _id: string;
  roleName?: string;
  description?: string;
  department?: string;
  departmentId?: string | null;
  isDepartmentHead?: boolean;
  reportingManager?: string;
  reportingManagerRoleId?: string | null;
  source?: string;
  routines?: RoleRoutine[];
  kpiTemplates?: RoleKpi[];
  capabilities?: RoleCapability[];
};

/** One pickable entry of a catalog (routines, KPI templates, capabilities). */
export type CatalogItem = { _id?: string; id?: string; name: string; department?: string };

export const ROLE_API = {
  roles: '/admin/roles',
  create: '/admin/create-role',
  update: (id: string) => `/admin/update-role/${id}`,
  remove: (id: string) => `/admin/delete-role/${id}`,
  departments: '/admin/tenant-departments',
  routines: '/admin/routines',
  kpis: '/admin/kpis-templates',
  capabilities: '/admin/capabilities',
  orgCapabilities: '/admin/org-capabilities',
  holders: '/admin/role-holders',
};

/* ─── helpers ─── */

/** Routines filed under "All Department(s)" are the tenant's shared ones: pre-ticked on a new role. */
const ALL_DEPARTMENT_NAMES = ['all department', 'all departments'];
export const isAllDepartment = (dept?: string) => ALL_DEPARTMENT_NAMES.includes((dept || '').trim().toLowerCase());

/** Catalog + selected entries missing from it, one per name, sorted by department then name. */
export function buildOptionList(catalog: CatalogItem[], selected: CatalogItem[]) {
  const seen = new Set<string>();
  return [...catalog, ...selected]
    .filter((o) => {
      const key = (o.name || '').trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort(
      (a, b) =>
        (a.department || 'General').localeCompare(b.department || 'General') || a.name.localeCompare(b.name),
    );
}

/** Word-by-word search: "task co" matches "Task Completion". */
export function matchesWords(item: { name: string; department?: string }, query: string) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const haystack = `${item.name || ''} ${item.department || ''}`.toLowerCase();
  return words.every((w) => haystack.includes(w));
}

/** "Monthly · 60 / 80 / 100", or "" when no targets are set. */
export function roleKpiScheduleLabel(k: RoleKpi) {
  if (!k?.periodTargets) return '';
  const { acceptable, required, target } = k.periodTargets;
  return `${k.period || 'Period'} · ${acceptable ?? 0} / ${required ?? 0} / ${target ?? 0}`;
}

/** Even split of 100 across the names (remainder to the first ones). */
export function distributeWeightsEvenly(names: string[]) {
  const out: Record<string, number> = {};
  if (!names.length) return out;
  const base = Math.floor(100 / names.length);
  let extra = 100 - base * names.length;
  for (const n of names) {
    out[n] = base + (extra > 0 ? 1 : 0);
    if (extra > 0) extra--;
  }
  return out;
}

/* ─── routine schedule groups on a role ─── */

export type ScheduleGroupKey = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'standard' | 'none';

export const ROUTINE_GROUP_LOOK: Record<ScheduleGroupKey, { label: string; color: string; icon: IconName }> = {
  daily: { label: 'Daily', color: '#0891b2', icon: icon('sun.max', 'today') },
  weekly: { label: 'Weekly', color: '#4f46e5', icon: icon('calendar', 'date_range') },
  monthly: { label: 'Monthly', color: '#db2777', icon: icon('calendar.circle', 'calendar_month') },
  yearly: { label: 'Yearly', color: '#0d9488', icon: icon('calendar.badge.plus', 'event') },
  standard: { label: 'Standard Operations', color: '#7c3aed', icon: icon('checklist', 'assignment_turned_in') },
  none: { label: 'No schedule', color: '#64748b', icon: icon('questionmark.circle', 'help_outline') },
};
const GROUP_ORDER: ScheduleGroupKey[] = ['daily', 'weekly', 'monthly', 'yearly', 'standard', 'none'];

export type DescribedRoutine = {
  routine: RoleRoutine;
  catalogEntry?: Routine;
  group: ScheduleGroupKey;
  /** "9:00 AM", or "" when there is no set time. */
  time: string;
  /** "Mon, Wed" / "Day 5", or "". */
  detail: string;
  sortKey: number;
};

/** The role's routine → its catalog routine: by id first, then by name. */
export function findCatalogRoutine(r: RoleRoutine, catalog: Routine[]) {
  return (
    (r.adminRoutineId ? catalog.find((c) => c.id === String(r.adminRoutineId)) : undefined) ||
    catalog.find((c) => c.name === r.name)
  );
}

function describe(r: RoleRoutine, entry?: Routine): Omit<DescribedRoutine, 'routine' | 'catalogEntry'> {
  if ((entry?.activityType ?? r.activityType) === 'standard_task') return { group: 'standard', time: '', detail: '', sortKey: 0 };
  const rec = entry?.recurrence;
  if (!rec) return { group: 'none', time: '', detail: '', sortKey: 0 };
  const raw = rec as { frequency?: string; time?: string };
  const group: ScheduleGroupKey = (['daily', 'weekly', 'monthly', 'yearly'] as const).includes(
    raw.frequency as 'daily',
  )
    ? (raw.frequency as ScheduleGroupKey)
    : 'none';
  const time = formatScheduleTime({ time: raw.time ?? '' });
  let detail = '';
  if (isKnownRecurrence(rec)) {
    const f = recurrenceToDialogForm({ name: '', recurrence: rec });
    if (f.frequency === 'weekly') detail = f.daysOfWeek.map((d) => WEEKDAYS[d]).join(', ');
    if (f.frequency === 'monthly') detail = `Day ${f.dayOfMonth}`;
  }
  const m = /^(\d{1,2}):(\d{2})$/.exec(raw.time ?? '');
  return { group, time, detail, sortKey: m ? Number(m[1]) * 60 + Number(m[2]) : 24 * 60 + 1 };
}

/** A role's routines split into Daily / Weekly / … groups (empty ones dropped), by time of day. */
export function groupRoleRoutines(list: RoleRoutine[] | undefined, catalog: Routine[]) {
  const described: DescribedRoutine[] = (list || []).map((routine) => {
    const catalogEntry = findCatalogRoutine(routine, catalog);
    return { routine, catalogEntry, ...describe(routine, catalogEntry) };
  });
  return GROUP_ORDER.map((key) => ({
    key,
    ...ROUTINE_GROUP_LOOK[key],
    items: described
      .filter((d) => d.group === key)
      .sort((a, b) => a.sortKey - b.sortKey || a.routine.name.localeCompare(b.routine.name)),
  })).filter((g) => g.items.length);
}

/* ─── offline sample data ───
 * Shown only while the server address (EXPO_PUBLIC_API_URL) is not set, so the
 * page can be seen without a backend. Example rows, not real data. */

export const OFFLINE_ROLES: RoleRecord[] = [
  {
    _id: 'offline-role-1',
    roleName: 'Accounts Executive',
    department: 'Accounts',
    reportingManager: 'Finance Manager',
    source: 'master',
    description: '<p>Keeps the books up to date and closes each month on time.</p>',
    routines: [{ adminRoutineId: 'offline-r1', name: 'Reconcile ledgers', department: 'Accounts' }],
    kpiTemplates: [{ kpiName: 'Invoices processed on time', weightage: 60 }],
    capabilities: [{ name: 'Activity Management' }, { name: 'KPI Management' }],
  },
  {
    _id: 'offline-role-2',
    roleName: 'Finance Manager',
    department: 'Accounts',
    source: 'user',
    isDepartmentHead: true,
    routines: [],
    kpiTemplates: [],
    capabilities: [{ name: 'Document Management' }],
  },
  {
    _id: 'offline-role-3',
    roleName: 'Sales Executive',
    department: 'Sales',
    reportingManager: 'Accounts Executive',
    reportingManagerRoleId: 'offline-role-1',
    source: 'user',
    routines: [{ adminRoutineId: 'offline-r3', name: 'Daily sales report', department: 'Sales' }],
    kpiTemplates: [{ kpiName: 'Monthly revenue' }],
    capabilities: [{ name: 'Email Management' }],
  },
  {
    _id: 'offline-role-4',
    roleName: 'HR Associate',
    department: 'Human Resources',
    source: 'master',
    routines: [{ adminRoutineId: 'offline-r4', name: 'Onboard a new employee', department: 'Human Resources' }],
    kpiTemplates: [],
    capabilities: [],
  },
];

export const OFFLINE_KPIS: CatalogItem[] = [
  { name: 'Invoices processed on time', department: 'Accounts' },
  { name: 'Monthly revenue', department: 'Sales' },
  { name: 'New leads contacted', department: 'Sales' },
  { name: 'Time to hire', department: 'Human Resources' },
];

export const OFFLINE_CAPABILITY_CATALOG: CatalogItem[] = [
  { name: 'Activity Management' },
  { name: 'Document Management' },
  { name: 'Email Management' },
  { name: 'KPI Management' },
  { name: 'Routine Management' },
  { name: 'Team Vibes Management' },
];
