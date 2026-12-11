import { useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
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

import { Pressable } from '@/components/Pressable';
import { ConfirmDialog, type ConfirmColor, type ConfirmRequest } from '@/components/ConfirmDialog';
import { Toast, type ToastSeverity, type ToastState } from '@/components/Toast';
import { SmallButton } from '@/components/SmallButton';
import { DepartmentDetail } from '@/features/admin/departments/DepartmentDetail';
import { DepartmentForm } from '@/features/admin/departments/DepartmentForm';
import { DepartmentList } from '@/features/admin/departments/DepartmentList';
import {
  downloadDepartmentsTemplate,
  orderByParent,
  pickAndParseDepartmentsFile,
} from '@/features/admin/departments/departmentExcel';
import {
  BP_PRIMARY,
  DEPT_API,
  ICONS,
  type Department,
  type DepartmentPayload,
} from '@/features/admin/departments/departmentShared';
import { styles } from '@/features/admin/departments/departmentsStyles';
import { OFFLINE_DEPARTMENTS } from '@/features/admin/departments/offlineDepartments';
import api, { isApiConfigured } from '@/services/api';

const EMPTY_FORM: DepartmentPayload = {
  departmentName: '',
  parentDepartment: '',
  parentDepartmentId: null,
  description: '',
  missionsGoals: '',
  purpose: '',
};

const OFFLINE_NOTE = 'Not saved to the server: the server address is not set yet';

const toForm = (d: Department): DepartmentPayload => ({
  departmentName: d.departmentName || '',
  parentDepartment: d.parentDepartment || '',
  parentDepartmentId: d.parentDepartmentId || null,
  description: d.description || '',
  missionsGoals: d.missionsGoals || '',
  purpose: d.purpose || '',
});

/** Admin › Departments: list + detail, and the create / edit form. */
export default function DepartmentsScreen() {
  const { width, height } = useWindowDimensions();
  const isMobile = width < 600;

  const [departments, setDepartments] = useState<Department[]>(isApiConfigured ? [] : OFFLINE_DEPARTMENTS);
  const [loading, setLoading] = useState(isApiConfigured);
  const [viewingDeptId, setViewingDeptId] = useState<string | null>(null);

  // Form state: `selectedDeptId` set = edit mode, `isCreateMode` = create mode.
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null);
  // Opened with ?create=1 ("Don't see your department? Create one" on Routines): start on the New Department form.
  const { create } = useLocalSearchParams<{ create?: string }>();
  const [isCreateMode, setIsCreateMode] = useState(create === '1');
  const showForm = isCreateMode || !!selectedDeptId;
  const [form, setForm] = useState<DepartmentPayload>(EMPTY_FORM);
  const [baseline, setBaseline] = useState<DepartmentPayload>(EMPTY_FORM);
  const dirty = JSON.stringify(form) !== JSON.stringify(baseline);

  const [snackbar, setSnackbar] = useState<ToastState>({ open: false, message: '', severity: 'success' });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDialog, setConfirmDialog] = useState<ConfirmRequest | null>(null);

  const notify = (message: string, severity: ToastSeverity) => setSnackbar({ open: true, message, severity });
  const closeSnackbar = useCallback(() => setSnackbar((s) => ({ ...s, open: false })), []);

  const askConfirm = (
    title: string,
    message: string,
    onConfirm: () => void,
    confirmLabel = 'Confirm',
    confirmColor: ConfirmColor = 'primary',
  ) => setConfirmDialog({ title, message, onConfirm, confirmLabel, confirmColor });

  /* ── fetch ── */
  const fetchDepartments = useCallback(async () => {
    if (!isApiConfigured) return;
    try {
      const res = await api.get<{ data?: Department[] }>(DEPT_API.list);
      setDepartments(res.data?.data || []);
    } catch {
      setDepartments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const sortedDepartments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? departments.filter(
          (d) =>
            d.departmentName?.toLowerCase().includes(q) ||
            d.parentDepartment?.toLowerCase().includes(q) ||
            d.description?.toLowerCase().includes(q) ||
            d.missionsGoals?.toLowerCase().includes(q),
        )
      : departments;
    // The built-in All Departments group always sits at the top, the rest are alphabetical
    return [...filtered].sort(
      (a, b) =>
        (b.isAll ? 1 : 0) - (a.isAll ? 1 : 0) || (a.departmentName || '').localeCompare(b.departmentName || ''),
    );
  }, [departments, searchQuery]);

  const viewingDept = departments.find((d) => d._id === viewingDeptId) || null;

  /* ── wide screens: auto-select the first department so the panel isn't empty.
     Phones start on the list instead. ── */
  useEffect(() => {
    if (!isMobile && !viewingDeptId && departments.length > 0) {
      setViewingDeptId(departments[0]._id);
    }
  }, [departments, isMobile, viewingDeptId]);

  /* ── open for edit ── */
  const handleDeptClick = (dept: Department) => {
    if (dept.isAll) return;
    const values = toForm(dept);
    setIsCreateMode(false);
    setSelectedDeptId(dept._id);
    setForm(values);
    setBaseline(values);
  };

  /* ── reset ── */
  const resetForm = useCallback(() => {
    setForm(EMPTY_FORM);
    setBaseline(EMPTY_FORM);
    setSelectedDeptId(null);
    setIsCreateMode(false);
  }, []);

  const openCreateMode = () => {
    setForm(EMPTY_FORM);
    setBaseline(EMPTY_FORM);
    setSelectedDeptId(null);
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
        message: 'Your changes to this department have not been saved yet. If you leave now, they will be lost.',
        onConfirm: action,
        confirmLabel: 'Leave',
        confirmColor: 'error',
      });
    },
    [showForm, dirty],
  );

  /* ── Android back button: form → list, detail → list (phones) ── */
  useEffect(() => {
    if (!showForm && !(isMobile && viewingDeptId)) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (showForm) confirmLeave(resetForm);
      else setViewingDeptId(null);
      return true;
    });
    return () => sub.remove();
  }, [showForm, isMobile, viewingDeptId, confirmLeave, resetForm]);

  /* ── delete ── */
  const handleDelete = async (id: string | null = selectedDeptId) => {
    if (!id) return;
    if (!isApiConfigured) {
      setDepartments((old) => old.filter((d) => d._id !== id));
      if (viewingDeptId === id) setViewingDeptId(null);
      if (showForm) resetForm();
      notify(OFFLINE_NOTE, 'warning');
      return;
    }
    try {
      await api.delete(DEPT_API.remove(id));
      notify('Department deleted successfully', 'success');
      if (viewingDeptId === id) setViewingDeptId(null);
      if (showForm) resetForm();
      await fetchDepartments();
    } catch {
      notify('Failed to delete department', 'error');
    }
  };

  /* ── save ── */
  const handleSave = async () => {
    if (!form.departmentName.trim()) {
      notify('Department Name is required', 'warning');
      return;
    }
    const payload = { ...form };

    if (!isApiConfigured) {
      const savedId = selectedDeptId ?? `offline-${Date.now()}`;
      setDepartments((old) =>
        selectedDeptId
          ? old.map((d) => (d._id === selectedDeptId ? { ...d, ...payload } : d))
          : [...old, { _id: savedId, ...payload, source: 'admin' }],
      );
      setBaseline(payload);
      setViewingDeptId(savedId);
      setSelectedDeptId(savedId);
      setIsCreateMode(false);
      notify(OFFLINE_NOTE, 'warning');
      return;
    }

    setSaving(true);
    try {
      let savedId = selectedDeptId;
      if (selectedDeptId) {
        await api.put(DEPT_API.update(selectedDeptId), payload);
      } else {
        const res = await api.post<{ department?: { _id?: string }; data?: { _id?: string } }>(
          DEPT_API.create,
          payload,
        );
        savedId = res.data?.department?._id || res.data?.data?._id || savedId;
      }
      setBaseline(payload);
      notify('Department saved successfully', 'success');
      await fetchDepartments();
      if (savedId) {
        setViewingDeptId(savedId);
        setSelectedDeptId(savedId);
        setIsCreateMode(false);
      }
    } catch {
      notify('Failed to save department', 'error');
    } finally {
      setSaving(false);
    }
  };

  /* ── download template ── */
  const handleDownloadTemplate = async () => {
    try {
      await downloadDepartmentsTemplate();
    } catch {
      notify('Could not create the template file', 'error');
    }
  };

  /* ── upload — creates departments one by one ── */
  const handleFileUpload = async () => {
    const result = await pickAndParseDepartmentsFile();
    if (result.kind === 'cancelled') return;
    if (result.kind === 'error') {
      notify(result.message, result.severity);
      return;
    }
    const parsed = result.rows;
    const doneMessage = `${parsed.length} department${parsed.length !== 1 ? 's' : ''} imported successfully.`;

    if (!isApiConfigured) {
      const stamp = Date.now();
      setDepartments((old) => [
        ...old,
        ...parsed.map((d, i) => ({ _id: `offline-${stamp}-${i}`, ...d, source: 'admin' })),
      ]);
      notify(`${doneMessage} ${OFFLINE_NOTE}`, 'warning');
      return;
    }

    setUploading(true);
    try {
      for (const dept of orderByParent(parsed)) {
        await api.post(DEPT_API.create, dept);
      }
      notify(doneMessage, 'success');
    } catch {
      notify('Some departments failed to import.', 'error');
    } finally {
      await fetchDepartments();
      setUploading(false);
    }
  };

  /* ── list panel (phone list screen / wide sidebar) ── */
  const deptListPanel = (
    <DepartmentList
      departments={sortedDepartments}
      viewingId={viewingDeptId}
      onSelect={setViewingDeptId}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      isMobile={isMobile}
      height={height}
    />
  );

  const emptyDetailState = (
    <View style={[styles.paper, styles.emptyPaper]}>
      <Text style={styles.emptyText} maxFontSizeMultiplier={1.4}>
        Select a department to view its details.
      </Text>
    </View>
  );

  /* ── detail panel (read-only view of one department) ── */
  const deptDetailPanel = viewingDept ? (
    <DepartmentDetail
      dept={viewingDept}
      isMobile={isMobile}
      onBack={() => setViewingDeptId(null)}
      onEdit={() => handleDeptClick(viewingDept)}
      onDelete={() =>
        askConfirm(
          'Delete department?',
          'Are you sure you want to delete this department?',
          () => handleDelete(viewingDept._id),
          'Delete',
          'error',
        )
      }
    />
  ) : null;

  /* ── render ── */
  return (
    <View style={styles.flex}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={{ padding: isMobile ? 8 : 20 }}
          keyboardShouldPersistTaps="handled">
          <View style={[styles.page, { padding: isMobile ? 12 : 24 }]}>
            {showForm ? (
              <DepartmentForm
                isCreateMode={isCreateMode}
                values={form}
                onChange={(patch) => setForm((f) => ({ ...f, ...patch }))}
                departments={departments}
                onBack={() => confirmLeave(resetForm)}
                saving={saving}
                compact={isMobile}
                onSave={() =>
                  askConfirm(
                    'Save department?',
                    'Are you sure you want to save this department?',
                    handleSave,
                    'Save',
                    'success',
                  )
                }
                onDelete={() =>
                  askConfirm(
                    'Delete department?',
                    'Are you sure you want to delete this department?',
                    () => handleDelete(),
                    'Delete',
                    'error',
                  )
                }
              />
            ) : (
              <View>
                <View style={styles.header}>
                  <View style={styles.headerTitle}>
                    <Text style={styles.pageTitle} maxFontSizeMultiplier={1.3} accessibilityRole="header">
                      Departments
                    </Text>
                    <View style={styles.totalChip}>
                      <Text style={styles.totalChipText} maxFontSizeMultiplier={1.3}>
                        {departments.length} total
                      </Text>
                    </View>
                  </View>
                  {/* Phones: one row — Download, Upload, then New Department — sized to fit. */}
                  <View style={[styles.headerActions, isMobile && styles.headerActionsMobile]}>
                    <SmallButton
                      icon={ICONS.download}
                      label="Download"
                      onPress={handleDownloadTemplate}
                      header
                      compact={isMobile}
                    />
                    <SmallButton
                      icon={ICONS.upload}
                      label={uploading ? 'Uploading…' : 'Upload'}
                      onPress={handleFileUpload}
                      disabled={uploading}
                      header
                      compact={isMobile}
                    />
                    <Pressable
                      onPress={() => confirmLeave(openCreateMode)}
                      accessibilityRole="button"
                      style={({ pressed }) => [
                        styles.newButton,
                        isMobile && styles.newButtonCompact,
                        pressed && styles.newButtonPressed,
                      ]}>
                      <SymbolView name={ICONS.add} size={20} tintColor="#fff" />
                      <Text style={styles.newButtonText} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                        New Department
                      </Text>
                    </Pressable>
                  </View>
                </View>

                {loading ? (
                  <View style={[styles.paper, styles.emptyPaper]}>
                    <ActivityIndicator color={BP_PRIMARY} />
                  </View>
                ) : departments.length === 0 ? (
                  <View style={[styles.paper, styles.emptyPaper]}>
                    <Text style={styles.emptyText} maxFontSizeMultiplier={1.4}>
                      No departments found. Click <Text style={styles.bold}>New Department</Text> to add one.
                    </Text>
                  </View>
                ) : isMobile ? (
                  (deptDetailPanel ?? deptListPanel)
                ) : (
                  <View style={styles.split}>
                    <View style={styles.sidebar}>{deptListPanel}</View>
                    <View style={styles.detailCol}>{deptDetailPanel ?? emptyDetailState}</View>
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
