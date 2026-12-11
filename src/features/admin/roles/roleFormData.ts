import type { RoleFormState } from '@/features/admin/roles/RoleForm';
import { isAllDepartment, type CatalogItem, type RoleRecord } from '@/features/admin/roles/roleShared';
import type { Routine } from '@/features/admin/routines/routineShared';

export const EMPTY_ROLE_FORM: RoleFormState = {
  roleName: '',
  description: '',
  department: '',
  departmentId: null,
  isDepartmentHead: false,
  reportingManager: '',
  reportingManagerRoleId: null,
  routines: [],
  kpiTemplates: [],
  capabilities: [],
};

export type RoleSaveResponse = {
  role?: { _id?: string };
  provisioned?: { routines?: number; kpis?: number; weights?: number };
  removed?: { routines?: number; kpis?: number };
};

export type RoleErrorBody = {
  message?: string;
  code?: string;
  existingRole?: { roleName?: string };
  detail?: { message?: string };
};

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Form values for editing an existing role. */
export function roleToForm(role: RoleRecord): RoleFormState {
  return {
    roleName: role.roleName || '',
    description: role.description || '',
    department: role.department || '',
    departmentId: role.departmentId || null,
    isDepartmentHead: !!role.isDepartmentHead,
    reportingManager: role.reportingManager || '',
    reportingManagerRoleId: role.reportingManagerRoleId || null,
    routines: (role.routines || []).map((r) => ({ ...r })),
    kpiTemplates: (role.kpiTemplates || []).map((k) => ({ ...k })),
    // A capability switched off earlier (enabled: false) counts as not on the role.
    capabilities: (role.capabilities || []).filter((c) => c.enabled !== false).map((c) => ({ ...c })),
  };
}

/** New roles start with the "All Department" routines and KPIs pre-ticked. */
export function newRoleForm(routineCatalog: Routine[], kpiCatalog: CatalogItem[]): RoleFormState {
  return {
    ...EMPTY_ROLE_FORM,
    routines: routineCatalog
      .filter((c) => isAllDepartment(c.department))
      .map((c) => ({
        adminRoutineId: c.id || null,
        name: c.name,
        department: c.department || '',
        notes: '',
        dueDate: '',
      })),
    kpiTemplates: kpiCatalog
      .filter((c) => c.name?.trim() && isAllDepartment(c.department))
      .map((c) => ({ kpiName: c.name.trim(), noOfDaysForKPITargets: 30, acceptable: 0, required: 0, target: 0 })),
  };
}

/** Body for create-role / update-role. */
export function buildRolePayload(
  form: RoleFormState,
  showHeadToggle: boolean,
  extra: { replaceExistingHead?: boolean },
) {
  return {
    roleName: form.roleName,
    description: form.description || '',
    department: form.department,
    departmentId: form.departmentId,
    reportingManager: form.reportingManager,
    reportingManagerRoleId: form.reportingManagerRoleId,
    // Only sent when the toggle is shown: a missing flag means "unchanged" to the server.
    ...(showHeadToggle ? { isDepartmentHead: form.isDepartmentHead } : {}),
    routines: form.routines.filter((r) => r.name?.trim()),
    kpiTemplates: form.kpiTemplates
      .filter((k) => k.kpiName?.trim())
      .map((k) => ({ ...k, weightage: Number(k.weightage) || 0 })),
    capabilities: form.capabilities.filter((c) => c.name?.trim()),
    ...extra,
  };
}

/** Toast text after a save, listing what the server provisioned / removed for existing users. */
export function roleSavedMessage(data: RoleSaveResponse | undefined) {
  const { provisioned, removed } = data || {};
  const notes: string[] = [];
  if (provisioned?.routines) notes.push(`${plural(provisioned.routines, 'new routine')} added for existing users`);
  if (removed?.routines) notes.push(`${plural(removed.routines, 'unchecked routine')} removed from existing users`);
  if (provisioned?.kpis) notes.push(`${plural(provisioned.kpis, 'new KPI')} added for existing users`);
  if (provisioned?.weights) notes.push(`KPI weights rebalanced for ${plural(provisioned.weights, 'existing user')}`);
  if (removed?.kpis) notes.push(`${plural(removed.kpis, 'removed KPI')} taken off existing users`);
  return notes.length ? `Role saved. ${notes.join('; ')}.` : 'Role saved successfully';
}

/** Roles filtered by the search text and grouped by department (A–Z). */
export function groupRolesByDepartment(roles: RoleRecord[], query: string): [string, RoleRecord[]][] {
  const q = query.trim().toLowerCase();
  const filtered = q
    ? roles.filter(
        (r) =>
          r.roleName?.toLowerCase().includes(q) ||
          r.department?.toLowerCase().includes(q) ||
          r.reportingManager?.toLowerCase().includes(q),
      )
    : roles;
  const groups: Record<string, RoleRecord[]> = {};
  for (const r of filtered) {
    const dept = r.department?.trim() || 'No Department';
    (groups[dept] ||= []).push(r);
  }
  return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
}
