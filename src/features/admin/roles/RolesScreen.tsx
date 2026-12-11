import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { ConfirmDialog, type ConfirmColor, type ConfirmRequest } from '@/components/ConfirmDialog';
import { Toast, type ToastSeverity, type ToastState } from '@/components/Toast';
import { isDocIntelEnabled } from '@/features/admin/adminModules';
import { BP_PRIMARY } from '@/features/admin/departments/departmentShared';
import { RoleDetail } from '@/features/admin/roles/RoleDetail';
import { RoleForm, type RoleFormState, type RoleTab } from '@/features/admin/roles/RoleForm';
import { RoleList } from '@/features/admin/roles/RoleList';
import { RolesHeader } from '@/features/admin/roles/RolesHeader';
import {
  EMPTY_ROLE_FORM,
  buildRolePayload,
  groupRolesByDepartment,
  newRoleForm,
  plural,
  roleSavedMessage,
  roleToForm,
  type RoleErrorBody,
  type RoleSaveResponse,
} from '@/features/admin/roles/roleFormData';
import { useRoleData, useRoleHolders } from '@/features/admin/roles/useRoleData';
import { downloadRolesTemplate, pickAndParseRolesFile } from '@/features/admin/roles/roleExcel';
import { ROLE_API, type RoleRecord } from '@/features/admin/roles/roleShared';
import { styles } from '@/features/admin/roles/rolesStyles';
import { OFFLINE_NOTE } from '@/features/admin/routines/routineShared';
import api, { ApiError, isApiConfigured } from '@/services/api';

/** Admin › Roles: roles grouped by department + detail, and the create / edit form. */
export default function RolesScreen() {
  const { width, height } = useWindowDimensions();
  const isMobile = width < 600;
  // Document Intelligence: a tenant's own roles can be made the head of their department.
  const showHeadToggle = isDocIntelEnabled();
  // Subscribing is free here: the role is created and the admin is handed to Agent Configuration.
  const canSubscribe = true;

  /* ── data ── */
  const {
    roles,
    setRoles,
    fetchRoles,
    listLoading,
    departments,
    routineCatalog,
    kpiCatalog,
    capabilityCatalog,
    isOrgOff,
  } = useRoleData();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  /* ── view / form state ── */
  const [viewingRoleId, setViewingRoleId] = useState<string | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [isCreateMode, setIsCreateMode] = useState(false);
  const showForm = isCreateMode || !!selectedRoleId;
  const [activeTab, setActiveTab] = useState<RoleTab>('description');
  const [form, setFormState] = useState<RoleFormState>(EMPTY_ROLE_FORM);
  const [baseline, setBaseline] = useState<RoleFormState>(EMPTY_ROLE_FORM);
  const dirty = JSON.stringify(form) !== JSON.stringify(baseline);
  const [headError, setHeadError] = useState('');
  const setForm = (update: (f: RoleFormState) => RoleFormState) => setFormState(update);

  const [snackbar, setSnackbar] = useState<ToastState>({ open: false, message: '', severity: 'success' });
  const showMsg = (message: string, severity: ToastSeverity = 'success') =>
    setSnackbar({ open: true, message, severity });
  const closeSnackbar = useCallback(() => setSnackbar((s) => ({ ...s, open: false })), []);

  const [confirmDialog, setConfirmDialog] = useState<ConfirmRequest | null>(null);
  const askConfirm = (
    title: string,
    message: string,
    onConfirm: () => void,
    confirmLabel = 'Confirm',
    confirmColor: ConfirmColor = 'primary',
  ) => setConfirmDialog({ title, message, onConfirm, confirmLabel, confirmColor });

  /* ── wide screens: auto-select the first role; phones start on the list ── */
  useEffect(() => {
    if (!isMobile && !viewingRoleId && roles.length > 0) setViewingRoleId(roles[0]._id);
  }, [roles, isMobile, viewingRoleId]);

  const viewingRole = roles.find((r) => r._id === viewingRoleId) || null;

  /* ── who holds the viewed head role ── */
  const viewingHolders = useRoleHolders(showHeadToggle && viewingRole?.isDepartmentHead ? viewingRole._id : null);
  const groupedRoles = useMemo(() => groupRolesByDepartment(roles, searchQuery), [roles, searchQuery]);

  const departmentOptions = useMemo(
    () => departments.filter((d) => d.departmentName).map((d) => ({ _id: d._id, departmentName: d.departmentName })),
    [departments],
  );
  const managerOptions = roles.filter((r) => r._id !== selectedRoleId && r.roleName?.trim());
  const kpiWeightTotal = form.kpiTemplates.reduce(
    (sum, k) => (k.kpiName?.trim() ? sum + (Number(k.weightage) || 0) : sum),
    0,
  );

  /* ── form helpers ── */
  const loadForm = (values: RoleFormState) => {
    setFormState(values);
    setBaseline(values);
    setHeadError('');
  };

  const resetForm = useCallback(() => {
    setIsCreateMode(false);
    setSelectedRoleId(null);
    setFormState(EMPTY_ROLE_FORM);
    setBaseline(EMPTY_ROLE_FORM);
    setHeadError('');
  }, []);

  const confirmLeave = useCallback(
    (action: () => void) => {
      if (!showForm || !dirty) {
        action();
        return;
      }
      setConfirmDialog({
        title: 'Unsaved changes',
        message: 'Your changes to this role have not been saved yet. If you leave now, they will be lost.',
        onConfirm: action,
        confirmLabel: 'Leave',
        confirmColor: 'error',
      });
    },
    [showForm, dirty],
  );

  const handleEditClick = (role: RoleRecord) => {
    setIsCreateMode(false);
    setSelectedRoleId(role._id);
    loadForm(roleToForm(role));
    setActiveTab('description');
  };

  const openCreateMode = () => {
    setSelectedRoleId(null);
    loadForm(newRoleForm(routineCatalog, kpiCatalog));
    setActiveTab('description');
    setIsCreateMode(true);
  };

  /* ── Android back: form → list, detail → list (phones) ── */
  useEffect(() => {
    if (!showForm && !(isMobile && viewingRoleId)) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (showForm) confirmLeave(resetForm);
      else setViewingRoleId(null);
      return true;
    });
    return () => sub.remove();
  }, [showForm, isMobile, viewingRoleId, confirmLeave, resetForm]);

  /* ── cross-page "create new X" shortcuts ── */
  const leaveTo = (go: () => void) =>
    confirmLeave(() => {
      resetForm();
      go();
    });
  const goCreateDepartment = () =>
    leaveTo(() => router.navigate({ pathname: '/admin-dashboard/departments', params: { create: '1' } }));
  const goCreateRoutine = () =>
    leaveTo(() => router.navigate({ pathname: '/admin-dashboard/routines', params: { create: '1' } }));
  const goCreateKpi = () =>
    leaveTo(() => router.navigate({ pathname: '/admin-dashboard/[module]', params: { module: 'kpi-templates' } }));

  /* ── delete ── */
  const handleDelete = async (id: string | null = selectedRoleId) => {
    if (!id) return;
    if (!isApiConfigured) {
      setRoles((prev) => prev.filter((r) => r._id !== id));
      resetForm();
      if (viewingRoleId === id) setViewingRoleId(null);
      showMsg(OFFLINE_NOTE, 'warning');
      return;
    }
    try {
      await api.delete(ROLE_API.remove(id));
      showMsg('Role deleted successfully');
      resetForm();
      if (viewingRoleId === id) setViewingRoleId(null);
      await fetchRoles();
    } catch {
      showMsg('Failed to delete role', 'error');
    }
  };

  /* ── save ── */
  const handleSave = async ({
    subscribe = false,
    ...extra
  }: { subscribe?: boolean; replaceExistingHead?: boolean } = {}) => {
    const missing = [!form.roleName.trim() && 'Role Name', !form.department.trim() && 'Department'].filter(Boolean);
    if (missing.length) {
      showMsg(`Please fill in: ${missing.join(', ')}`, 'warning');
      return;
    }
    if (kpiWeightTotal > 100) {
      setActiveTab('kpis');
      showMsg(`KPI weights total ${kpiWeightTotal}%. Reduce them to 100% or less.`, 'warning');
      return;
    }

    const payload = buildRolePayload(form, showHeadToggle, extra);

    const goSubscribe = (savedId: string) => {
      if (subscribe && canSubscribe && savedId) {
        router.navigate({
          pathname: '/admin-dashboard/subscription',
          params: { tab: 'configure', roleId: savedId },
        });
      }
    };

    if (!isApiConfigured) {
      const savedId = selectedRoleId ?? `offline-role-${Date.now()}`;
      const row: RoleRecord = { _id: savedId, source: 'user', ...payload };
      setRoles((prev) =>
        selectedRoleId ? prev.map((r) => (r._id === selectedRoleId ? { ...r, ...payload } : r)) : [...prev, row],
      );
      resetForm();
      setViewingRoleId(savedId);
      showMsg(OFFLINE_NOTE, 'warning');
      goSubscribe(savedId);
      return;
    }

    setSaving(true);
    try {
      const res = selectedRoleId
        ? await api.put<RoleSaveResponse>(ROLE_API.update(selectedRoleId), payload)
        : await api.post<RoleSaveResponse>(ROLE_API.create, payload);
      const savedId = selectedRoleId || res.data?.role?._id || '';
      showMsg(roleSavedMessage(res.data));
      await fetchRoles();
      resetForm();
      if (savedId) setViewingRoleId(savedId);
      goSubscribe(savedId);
    } catch (err) {
      const status = err instanceof ApiError ? err.status : 0;
      const data = (err instanceof ApiError ? err.data : {}) as RoleErrorBody;
      if (status === 409 && data.code === 'DEPARTMENT_HEAD_EXISTS') {
        if (data.existingRole) {
          askConfirm(
            'Change the head of department?',
            `${data.existingRole.roleName} is currently the head of ${form.department.trim()}. Make ${form.roleName.trim()} the head instead?`,
            () => handleSave({ replaceExistingHead: true, subscribe }),
            'Make head',
            'warning',
          );
        } else {
          showMsg(data.message || 'Another role is already the head of this department.', 'warning');
          await fetchRoles();
        }
        return;
      }
      if (status === 400 && data.code === 'HEAD_NEEDS_DEPARTMENT') {
        setHeadError(data.message || 'Pick a department first');
        return;
      }
      showMsg(data.message || data.detail?.message || (err as Error)?.message || 'Failed to save role', 'error');
    } finally {
      setSaving(false);
    }
  };

  /* ── download template ── */
  const handleDownloadTemplate = async () => {
    try {
      await downloadRolesTemplate();
    } catch {
      showMsg('Could not create the template file', 'error');
    }
  };

  /* ── upload .xlsx / .xls / .csv ── */
  const handleUpload = async () => {
    const result = await pickAndParseRolesFile();
    if (result.kind === 'cancelled') return;
    if (result.kind === 'error') {
      showMsg(result.message, result.severity);
      return;
    }
    const parsed = result.rows;

    if (!isApiConfigured) {
      const stamp = Date.now();
      setRoles((prev) => [
        ...prev,
        ...parsed.map((r, i) => ({ ...r, _id: `offline-role-${stamp}-${i}`, source: 'user' })),
      ]);
      showMsg(`${plural(parsed.length, 'role')} imported. ${OFFLINE_NOTE}`, 'warning');
      return;
    }

    setUploading(true);
    let created = 0;
    for (const role of parsed) {
      try {
        await api.post(ROLE_API.create, role);
        created++;
      } catch {
        // skip duplicates or invalid rows
      }
    }
    setUploading(false);
    showMsg(`${plural(created, 'role')} imported successfully.`);
    await fetchRoles();
  };

  /* ── list panel ── */
  const listPanel = (
    <RoleList
      groupedRoles={groupedRoles}
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      viewingRoleId={viewingRoleId}
      onSelect={setViewingRoleId}
      showHeadToggle={showHeadToggle}
      isMobile={isMobile}
      height={height}
    />
  );

  /* ── detail panel ── */
  const detailPanel = viewingRole ? (
    <RoleDetail
      role={viewingRole}
      isMobile={isMobile}
      showHeadToggle={showHeadToggle}
      holders={viewingHolders}
      routineCatalog={routineCatalog}
      isOrgOff={isOrgOff}
      onBack={() => setViewingRoleId(null)}
      onEdit={() => handleEditClick(viewingRole)}
      onDelete={() =>
        askConfirm(
          'Delete Role?',
          'Are you sure you want to delete this role?',
          () => handleDelete(viewingRole._id),
          'Delete',
          'error',
        )
      }
    />
  ) : null;

  const emptyDetail = (
    <View style={[styles.paper, styles.emptyPaper]}>
      <Text style={styles.emptyText} maxFontSizeMultiplier={1.4}>
        Select a role to view its details.
      </Text>
    </View>
  );

  return (
    <View style={styles.flex}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={{ padding: isMobile ? 8 : 20 }}
          keyboardShouldPersistTaps="handled">
          <View style={[styles.page, { padding: isMobile ? 12 : 24 }]}>
            {showForm ? (
              <RoleForm
                form={form}
                setForm={setForm}
                isCreateMode={isCreateMode}
                compact={isMobile}
                activeTab={activeTab}
                onTabChange={setActiveTab}
                departments={departmentOptions}
                managerOptions={managerOptions}
                routineCatalog={routineCatalog}
                kpiCatalog={kpiCatalog}
                capabilityCatalog={capabilityCatalog}
                isOrgOff={isOrgOff}
                showHeadToggle={showHeadToggle}
                headError={headError}
                onClearHeadError={() => setHeadError('')}
                canSubscribe={canSubscribe}
                kpiWeightTotal={kpiWeightTotal}
                onCreateDepartment={goCreateDepartment}
                onCreateRoutine={goCreateRoutine}
                onCreateKpi={goCreateKpi}
                onRemoveKpi={(name) =>
                  askConfirm(
                    'Remove KPI?',
                    `Are you sure you want to remove "${name}" from this role? Its configured targets will be lost.`,
                    () => setForm((f) => ({ ...f, kpiTemplates: f.kpiTemplates.filter((k) => k.kpiName !== name) })),
                    'Remove',
                    'error',
                  )
                }
                onCancel={() => confirmLeave(resetForm)}
                onSave={() =>
                  askConfirm(
                    isCreateMode ? 'Create Role?' : 'Save Role?',
                    isCreateMode
                      ? 'Are you sure you want to create this role?'
                      : 'Are you sure you want to save the changes to this role?',
                    () => handleSave(),
                    isCreateMode ? 'Create' : 'Save',
                    'primary',
                  )
                }
                onSubscribe={() =>
                  askConfirm(
                    'Subscribe to this role?',
                    'This creates the role and takes you to Agent Configuration, where its department and capabilities are already selected. Nothing is charged here.',
                    () => handleSave({ subscribe: true }),
                    'Continue',
                    'primary',
                  )
                }
                onDelete={
                  !isCreateMode
                    ? () =>
                        askConfirm(
                          'Delete Role?',
                          'Are you sure you want to delete this role?',
                          () => handleDelete(selectedRoleId),
                          'Delete',
                          'error',
                        )
                    : undefined
                }
                saving={saving}
              />
            ) : (
              <View>
                <RolesHeader
                  total={roles.length}
                  isMobile={isMobile}
                  uploading={uploading}
                  onDownload={handleDownloadTemplate}
                  onUpload={handleUpload}
                  onNew={openCreateMode}
                />

                {listLoading ? (
                  <View style={[styles.paper, styles.emptyPaper]}>
                    <ActivityIndicator color={BP_PRIMARY} />
                  </View>
                ) : roles.length === 0 ? (
                  <View style={[styles.paper, styles.emptyPaper]}>
                    <Text style={styles.emptyText} maxFontSizeMultiplier={1.4}>
                      No roles found. Tap <Text style={styles.bold}>New Role</Text> to add one.
                    </Text>
                  </View>
                ) : isMobile ? (
                  (detailPanel ?? listPanel)
                ) : (
                  <View style={styles.split}>
                    <View style={styles.sidebar}>{listPanel}</View>
                    <View style={styles.detailCol}>{detailPanel ?? emptyDetail}</View>
                  </View>
                )}
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Toast {...snackbar} onClose={closeSnackbar} duration={4000} />
      <ConfirmDialog request={confirmDialog} onClose={() => setConfirmDialog(null)} />
    </View>
  );
}
