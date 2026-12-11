import { useCallback, useEffect, useState } from 'react';

import type { Department } from '@/features/admin/departments/departmentShared';
import { OFFLINE_DEPARTMENTS } from '@/features/admin/departments/offlineDepartments';
import {
  OFFLINE_CAPABILITY_CATALOG,
  OFFLINE_KPIS,
  OFFLINE_ROLES,
  ROLE_API,
  type CatalogItem,
  type RoleRecord,
} from '@/features/admin/roles/roleShared';
import { OFFLINE_ROUTINES, toRoutine, type Routine } from '@/features/admin/routines/routineShared';
import api, { isApiConfigured } from '@/services/api';

const byDepartment = <T extends { department?: string }>(list: T[]) =>
  [...list].sort((a, b) => (a.department || '').localeCompare(b.department || ''));

/** Roles plus the catalogs the role form picks from (departments, routines, KPIs, capabilities). */
export function useRoleData() {
  const [roles, setRoles] = useState<RoleRecord[]>(isApiConfigured ? [] : OFFLINE_ROLES);
  const [departments, setDepartments] = useState<Department[]>(isApiConfigured ? [] : OFFLINE_DEPARTMENTS);
  const [routineCatalog, setRoutineCatalog] = useState<Routine[]>(isApiConfigured ? [] : OFFLINE_ROUTINES);
  const [kpiCatalog, setKpiCatalog] = useState<CatalogItem[]>(isApiConfigured ? [] : OFFLINE_KPIS);
  const [capabilityCatalog, setCapabilityCatalog] = useState<CatalogItem[]>(
    isApiConfigured ? [] : OFFLINE_CAPABILITY_CATALOG,
  );
  const [orgOffNames, setOrgOffNames] = useState<string[]>([]);
  const [listLoading, setListLoading] = useState(isApiConfigured);

  const isOrgOff = useCallback((name: string) => orgOffNames.includes(name), [orgOffNames]);

  const fetchRoles = useCallback(async () => {
    if (!isApiConfigured) return;
    try {
      const r = await api.get<{ data?: RoleRecord[] }>(ROLE_API.roles);
      setRoles(Array.isArray(r.data?.data) ? r.data.data : []);
    } catch {
      // keep what is shown
    }
  }, []);

  useEffect(() => {
    if (!isApiConfigured) return;
    fetchRoles().finally(() => setListLoading(false));
    api
      .get<{ data?: Department[] }>(ROLE_API.departments)
      .then((r) => setDepartments(Array.isArray(r.data?.data) ? r.data.data : []))
      .catch(() => {});
    api
      .get<{ data?: Record<string, unknown>[] }>(ROLE_API.routines)
      .then((r) => setRoutineCatalog(byDepartment((Array.isArray(r.data?.data) ? r.data.data : []).map(toRoutine))))
      .catch(() => {});
    api
      .get<{ data?: CatalogItem[] }>(ROLE_API.kpis)
      .then((r) => setKpiCatalog(byDepartment(Array.isArray(r.data?.data) ? r.data.data : [])))
      .catch(() => {});
    // One Capability doc (or an array of one): flatten capGroups[].capabilities[] into {name, department}.
    api
      .get<{ data?: unknown }>(ROLE_API.capabilities)
      .then((r) => {
        type Group = { department?: string; name?: string; capabilities?: { name?: string; department?: string }[] };
        const raw = r.data?.data;
        const doc = (Array.isArray(raw) ? raw[0] : raw) as { capGroups?: Group[] } | undefined;
        const flat: CatalogItem[] = [];
        (doc?.capGroups || []).forEach((group) =>
          (group.capabilities || []).forEach((c) => {
            const name = (c.name || '').trim();
            if (name) flat.push({ name, department: c.department || group.department || group.name || '' });
          }),
        );
        setCapabilityCatalog(byDepartment(flat));
      })
      .catch(() => {});
    // Capabilities switched off for the whole organisation (Organization Profile).
    api
      .get<{ data?: { name: string; enabled: boolean }[] }>(ROLE_API.orgCapabilities)
      .then((r) => setOrgOffNames((r.data?.data || []).filter((c) => !c.enabled).map((c) => c.name)))
      .catch(() => {});
  }, [fetchRoles]);

  return {
    roles,
    setRoles,
    fetchRoles,
    listLoading,
    departments,
    routineCatalog,
    kpiCatalog,
    capabilityCatalog,
    isOrgOff,
  };
}

/** Who holds a head-of-department role (null while loading or when no role is given). */
export function useRoleHolders(headRoleId: string | null) {
  const [holders, setHolders] = useState<{ userName?: string; email?: string }[] | null>(null);
  useEffect(() => {
    setHolders(null);
    if (!headRoleId || !isApiConfigured) return undefined;
    let cancelled = false;
    api
      .get<{ data?: { userName?: string; email?: string }[] }>(ROLE_API.holders, { params: { roleId: headRoleId } })
      .then((res) => {
        if (!cancelled) setHolders(res.data?.data || []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [headRoleId]);
  return holders;
}
