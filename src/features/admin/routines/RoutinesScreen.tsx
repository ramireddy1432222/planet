import { router, useLocalSearchParams } from 'expo-router';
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
import { BP_PRIMARY, type Department } from '@/features/admin/departments/departmentShared';
import { OFFLINE_DEPARTMENTS } from '@/features/admin/departments/offlineDepartments';
import { RoutineDetail } from '@/features/admin/routines/RoutineDetail';
import { RoutineForm, RoutineFormFooter } from '@/features/admin/routines/RoutineForm';
import { RoutineList } from '@/features/admin/routines/RoutineList';
import { RoutineScheduleDialog } from '@/features/admin/routines/RoutineScheduleDialog';
import { RoutinesHeader } from '@/features/admin/routines/RoutinesHeader';
import { downloadRoutinesTemplate, pickAndParseRoutinesFile } from '@/features/admin/routines/routineExcel';
import {
  OFFLINE_NOTE,
  OFFLINE_ROUTINES,
  ROUTINE_API,
  applySavedRoutine,
  groupByDept,
  rolesWithRoutine,
  toRoutine,
  type ActivityType,
  type Role,
  type Routine,
} from '@/features/admin/routines/routineShared';
import { styles } from '@/features/admin/routines/routinesStyles';
import api, { ApiError, isApiConfigured } from '@/services/api';
import { dialogFormToRecurrence, recurrenceToDialogForm } from '@/utils/routineRecurrence';

type FormState = {
  name: string;
  department: string;
  recurrence: Routine['recurrence'];
  activityType: ActivityType;
  procedure: string;
  roleIds: string[];
};

const EMPTY_FORM: FormState = {
  name: '',
  department: '',
  recurrence: null,
  activityType: 'routine',
  procedure: '',
  roleIds: [],
};

const errorMessage = (err: unknown, fallback: string) =>
  (err instanceof ApiError && typeof err.data?.message === 'string' && err.data.message) || fallback;

/** Admin › Routines / Standard Operations: grouped list + detail, and the add / edit form. */
export default function RoutinesScreen() {
  const { width, height } = useWindowDimensions();
  const isMobile = width < 600;

  const [routines, setRoutines] = useState<Routine[]>(isApiConfigured ? [] : OFFLINE_ROUTINES);
  const [departments, setDepartments] = useState<Department[]>(isApiConfigured ? [] : OFFLINE_DEPARTMENTS);
  const [roles, setRoles] = useState<Role[]>([]);
  const [listLoading, setListLoading] = useState(isApiConfigured);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Opened from another page: ?create=1 starts on the add form, ?view=<id> opens that routine.
  const { create, view } = useLocalSearchParams<{ create?: string; view?: string }>();
  const [viewingId, setViewingId] = useState<string | null>(view || null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreateMode, setIsCreateMode] = useState(create === '1');
  const showForm = isCreateMode || !!selectedId;

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [baseline, setBaseline] = useState<FormState>(EMPTY_FORM);
  const dirty = JSON.stringify(form) !== JSON.stringify(baseline);
  const [scheduleOpen, setScheduleOpen] = useState(false);

  const [snackbar, setSnackbar] = useState<ToastState>({ open: false, message: '', severity: 'success' });
  const showMsg = (message: string, severity: ToastSeverity = 'success') => setSnackbar({ open: true, message, severity });
  const closeSnackbar = useCallback(() => setSnackbar((s) => ({ ...s, open: false })), []);

  const [confirmDialog, setConfirmDialog] = useState<ConfirmRequest | null>(null);
  const askConfirm = (
    title: string,
    message: string,
    onConfirm: () => void,
    confirmLabel = 'Confirm',
    confirmColor: ConfirmColor = 'primary',
  ) => setConfirmDialog({ title, message, onConfirm, confirmLabel, confirmColor });

  /* ── fetch ── */
  const fetchRoles = useCallback(async (): Promise<Role[]> => {
    if (!isApiConfigured) return [];
    try {
      const r = await api.get<{ data?: Role[] }>(ROUTINE_API.roles);
      const data = Array.isArray(r.data?.data) ? r.data.data : [];
      setRoles(data);
      return data;
    } catch {
      return [];
    }
  }, []);

  useEffect(() => {
    if (!isApiConfigured) return;
    api
      .get<{ data?: Department[] }>(ROUTINE_API.departments)
      .then((r) => setDepartments(Array.isArray(r.data?.data) ? r.data.data : []))
      .catch(() => {});
    fetchRoles();
    api
      .get<{ data?: Record<string, unknown>[] }>(ROUTINE_API.list)
      .then((r) => setRoutines((Array.isArray(r.data?.data) ? r.data.data : []).map(toRoutine)))
      .catch(() => {})
      .finally(() => setListLoading(false));
  }, [fetchRoles]);

  /* ── wide screens: auto-select the first routine; phones start on the list ── */
  useEffect(() => {
    if (!isMobile && !viewingId && routines.length > 0) {
      setViewingId(groupByDept(routines)[0]?.[1][0]?.id ?? routines[0].id);
    }
  }, [routines, isMobile, viewingId]);

  const grouped = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? routines.filter((r) => r.name.toLowerCase().includes(q) || r.department.toLowerCase().includes(q))
      : routines;
    return groupByDept(filtered);
  }, [routines, searchQuery]);

  const viewingRoutine = routines.find((r) => r.id === viewingId) || null;
  const departmentNames = useMemo(
    () => [...new Set(departments.map((d) => d.departmentName).filter(Boolean))],
    [departments],
  );
  const selectedRoles = roles.filter((r) => form.roleIds.includes(r._id));

  /* ── form helpers ── */
  const loadForm = (values: FormState) => {
    setForm(values);
    setBaseline(values);
  };

  const resetForm = useCallback(() => {
    setIsCreateMode(false);
    setSelectedId(null);
    setForm(EMPTY_FORM);
    setBaseline(EMPTY_FORM);
  }, []);

  const openCreateMode = () => {
    setSelectedId(null);
    loadForm(EMPTY_FORM);
    setIsCreateMode(true);
  };

  /** Asks before throwing away unsaved form changes, like the web's confirmLeave. */
  const confirmLeave = useCallback(
    (action: () => void) => {
      if (!showForm || !dirty) {
        action();
        return;
      }
      setConfirmDialog({
        title: 'Unsaved changes',
        message: 'Your changes to this routine have not been saved yet. If you leave now, they will be lost.',
        onConfirm: action,
        confirmLabel: 'Leave',
        confirmColor: 'error',
      });
    },
    [showForm, dirty],
  );

  /* ── open for edit: also works out which roles already have this routine ── */
  const handleEditClick = async (routine: Routine) => {
    const values: FormState = {
      name: routine.name,
      department: routine.department,
      recurrence: routine.recurrence,
      activityType: routine.activityType,
      procedure: routine.procedure,
      roleIds: rolesWithRoutine(roles, routine),
    };
    setIsCreateMode(false);
    setSelectedId(routine.id);
    loadForm(values);

    const fresh = await fetchRoles();
    if (fresh.length) loadForm({ ...values, roleIds: rolesWithRoutine(fresh, routine) });
  };

  /* ── Android back: form → list, detail → list (phones) ── */
  useEffect(() => {
    if (!showForm && !(isMobile && viewingId)) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (showForm) confirmLeave(resetForm);
      else setViewingId(null);
      return true;
    });
    return () => sub.remove();
  }, [showForm, isMobile, viewingId, confirmLeave, resetForm]);

  /* ── delete ── */
  const handleDelete = async (id: string | null = selectedId) => {
    if (!id) return;
    if (!isApiConfigured) {
      setRoutines((prev) => prev.filter((r) => r.id !== id));
      resetForm();
      if (viewingId === id) setViewingId(null);
      showMsg(OFFLINE_NOTE, 'warning');
      return;
    }
    try {
      await api.delete(ROUTINE_API.item(id));
      setRoutines((prev) => prev.filter((r) => r.id !== id));
      fetchRoles();
      showMsg('Routine deleted successfully');
      resetForm();
      if (viewingId === id) setViewingId(null);
    } catch {
      showMsg('Failed to delete routine', 'error');
    }
  };

  /* ── save ── */
  const handleSave = async () => {
    const missing = [!form.name.trim() && 'Activity Name', !form.department.trim() && 'Department'].filter(Boolean);
    if (missing.length) {
      showMsg(`Please fill in: ${missing.join(', ')}`, 'warning');
      return;
    }

    const payload = {
      name: form.name.trim(),
      department: form.department.trim(),
      activityType: form.activityType,
      procedure: form.procedure || '',
      recurrence: form.activityType === 'standard_task' ? null : form.recurrence,
      roleIds: form.roleIds,
    };

    if (!isApiConfigured) {
      const id = selectedId ?? `offline-${Date.now()}`;
      const row: Routine = { id, source: 'user', ...payload };
      setRoutines((prev) =>
        selectedId ? prev.map((r) => (r.id === selectedId ? { ...r, ...payload } : r)) : [...prev, row],
      );
      resetForm();
      setViewingId(id);
      showMsg(OFFLINE_NOTE, 'warning');
      return;
    }

    setSaving(true);
    try {
      let id = selectedId;
      if (selectedId) {
        const { data } = await api.put<{ data?: Record<string, unknown> }>(ROUTINE_API.item(selectedId), payload);
        const saved = data?.data || {};
        setRoutines((prev) => prev.map((r) => (r.id === selectedId ? applySavedRoutine(r, saved, payload) : r)));
      } else {
        const { data } = await api.post<{ data?: Record<string, unknown> }>(ROUTINE_API.list, {
          ...payload,
          source: 'user',
        });
        const saved = data?.data || {};
        id = String(saved._id ?? '');
        setRoutines((prev) => [...prev, { ...toRoutine({ ...payload, ...saved }), id: id!, source: 'user' }]);
      }
      await fetchRoles();
      showMsg(selectedId ? 'Routine saved successfully' : 'Routine created successfully');
      resetForm();
      if (id) setViewingId(id);
    } catch (err) {
      showMsg(errorMessage(err, 'Failed to save routine'), 'error');
    } finally {
      setSaving(false);
    }
  };

  /* ── download template ── */
  const handleDownloadTemplate = async () => {
    try {
      await downloadRoutinesTemplate();
    } catch {
      showMsg('Could not create the template file', 'error');
    }
  };

  /* ── upload .xlsx / .xls / .csv ── */
  const handleUpload = async () => {
    const result = await pickAndParseRoutinesFile();
    if (result.kind === 'cancelled') return;
    if (result.kind === 'error') {
      showMsg(result.message, result.severity);
      return;
    }
    const parsed = result.rows;

    if (!isApiConfigured) {
      const stamp = Date.now();
      setRoutines((prev) => [
        ...prev,
        ...parsed.map((r, i) =>
          toRoutine({ _id: `offline-${stamp}-${i}`, ...r, source: 'user', activityType: 'routine' }),
        ),
      ]);
      showMsg(`${parsed.length} row${parsed.length !== 1 ? 's' : ''} imported. ${OFFLINE_NOTE}`, 'warning');
      return;
    }

    setUploading(true);
    try {
      const { data } = await api.post<{ data?: Record<string, unknown>[]; message?: string; skipped?: number }>(
        ROUTINE_API.bulk,
        { routines: parsed },
      );
      const added = (Array.isArray(data?.data) ? data.data : []).map(toRoutine);
      setRoutines((prev) => [...prev, ...added]);
      showMsg(
        data?.message || `${added.length} row${added.length !== 1 ? 's' : ''} imported successfully.`,
        data?.skipped ? 'warning' : 'success',
      );
    } catch (err) {
      showMsg(errorMessage(err, 'Failed to read file.'), 'error');
    } finally {
      setUploading(false);
    }
  };

  /* ── list panel ── */
  const listPanel = (
    <RoutineList
      grouped={grouped}
      viewingId={viewingId}
      onSelect={setViewingId}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      isMobile={isMobile}
      height={height}
    />
  );

  /* ── detail panel ── */
  const detailPanel = viewingRoutine ? (
    <RoutineDetail
      routine={viewingRoutine}
      isMobile={isMobile}
      onBack={() => setViewingId(null)}
      onEdit={() => confirmLeave(() => handleEditClick(viewingRoutine))}
      onDelete={() =>
        askConfirm(
          'Delete activity?',
          'Are you sure you want to delete this activity?',
          () => handleDelete(viewingRoutine.id),
          'Delete',
          'error',
        )
      }
    />
  ) : null;

  const emptyDetail = (
    <View style={[styles.paper, styles.emptyPaper]}>
      <Text style={styles.emptyText} maxFontSizeMultiplier={1.4}>
        Select a routine to view its details.
      </Text>
    </View>
  );

  const formTitle = isCreateMode
    ? 'Add Routine / Standard Operation'
    : form.activityType === 'standard_task'
      ? 'Edit Standard Operation'
      : 'Edit Routine';

  return (
    <View style={styles.flex}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView style={styles.flex} contentContainerStyle={{ padding: isMobile ? 8 : 20 }} keyboardShouldPersistTaps="handled">
          <View style={[styles.page, { padding: isMobile ? 12 : 24 }]}>
            {showForm ? (
              <RoutineForm
                title={formTitle}
                activityType={form.activityType}
                onActivityTypeChange={(activityType) => setForm((f) => ({ ...f, activityType }))}
                name={form.name}
                onNameChange={(name) => setForm((f) => ({ ...f, name }))}
                department={form.department}
                onDepartmentChange={(department) => setForm((f) => ({ ...f, department }))}
                departments={departmentNames}
                onCreateDepartment={() =>
                  confirmLeave(() => {
                    resetForm();
                    router.navigate({ pathname: '/admin-dashboard/departments', params: { create: '1' } });
                  })
                }
                roles={roles}
                selectedRoles={selectedRoles}
                onRolesChange={(list) => setForm((f) => ({ ...f, roleIds: list.map((r) => r._id) }))}
                recurrence={form.recurrence}
                onOpenSchedule={() => setScheduleOpen(true)}
                procedure={form.procedure}
                onProcedureChange={(procedure) => setForm((f) => ({ ...f, procedure }))}
                onCancel={() => confirmLeave(resetForm)}
                compact={isMobile}
              />
            ) : (
              <View>
                <RoutinesHeader
                  total={routines.length}
                  isMobile={isMobile}
                  uploading={uploading}
                  onDownloadTemplate={handleDownloadTemplate}
                  onUpload={handleUpload}
                  onAdd={() => confirmLeave(openCreateMode)}
                />

                {listLoading ? (
                  <View style={[styles.paper, styles.emptyPaper]}>
                    <ActivityIndicator color={BP_PRIMARY} />
                  </View>
                ) : routines.length === 0 ? (
                  <View style={[styles.paper, styles.emptyPaper]}>
                    <Text style={styles.emptyText} maxFontSizeMultiplier={1.4}>
                      No routines yet. Tap <Text style={styles.bold}>Add</Text> to create one.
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
        {showForm ? (
          <RoutineFormFooter
            isCreateMode={isCreateMode}
            onCancel={() => confirmLeave(resetForm)}
            onSave={() =>
              askConfirm(
                isCreateMode ? 'Add Routine / Standard Operation?' : 'Save Changes?',
                isCreateMode
                  ? 'Are you sure you want to create this activity?'
                  : 'Are you sure you want to save the changes to this activity?',
                handleSave,
                isCreateMode ? 'Add' : 'Save',
                'primary',
              )
            }
            onDelete={
              !isCreateMode
                ? () =>
                    askConfirm(
                      'Delete activity?',
                      'Are you sure you want to delete this activity?',
                      () => handleDelete(selectedId),
                      'Delete',
                      'error',
                    )
                : undefined
            }
            saving={saving}
            compact={isMobile}
          />
        ) : null}
      </KeyboardAvoidingView>

      <Toast {...snackbar} onClose={closeSnackbar} duration={4000} />
      <ConfirmDialog request={confirmDialog} onClose={() => setConfirmDialog(null)} />
      <RoutineScheduleDialog
        open={scheduleOpen}
        initial={recurrenceToDialogForm({ name: form.name, recurrence: form.recurrence })}
        onClose={() => setScheduleOpen(false)}
        onSave={(f) => {
          setForm((prev) => ({ ...prev, recurrence: dialogFormToRecurrence(f) }));
          setScheduleOpen(false);
        }}
        titleSuffix="Schedule"
      />
    </View>
  );
}
