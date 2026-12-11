import { StyleSheet } from 'react-native';

import { HEADING } from '@/features/admin/departments/departmentShared';
import { SCHEDULE_ACCENT } from '@/features/admin/routines/routineShared';

export const LABEL = '#475569';
export const MUTED = '#94a3b8';
export const LINK = '#1565c0';
export const PRIMARY = '#1976d2';
export const CARD_BORDER = '#e6e9f2';
export const STANDARD_ACCENT = '#7c3aed';
const FIELD_BG = '#f8fafc';

/** A 6-digit hex colour with a 2-digit hex alpha appended. */
export const tint = (hex: string, alpha: string) => `${hex}${alpha}`;

/** Styles of the add / edit routine form (RoutineForm.tsx). */
export const styles = StyleSheet.create({
  flex: { flex: 1 },

  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 20 },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: CARD_BORDER,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 1px 3px rgba(15,23,42,0.06)',
  },
  backButtonPressed: { backgroundColor: '#f1f5f9' },
  pageTitle: { fontSize: 24, fontWeight: '800', color: HEADING },
  pageTitleCompact: { fontSize: 19 },
  pageSubtitle: { marginTop: 2, fontSize: 13.5, color: '#64748b' },

  stack: { gap: 16 },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: 24 },
  basicsColumn: { width: '36%' },
  editorColumn: { flex: 1 },

  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: CARD_BORDER,
    backgroundColor: '#fff',
    boxShadow: '0px 4px 16px rgba(15,23,42,0.05)',
  },
  caption: { fontSize: 15, fontWeight: '800', color: HEADING, marginBottom: 14 },

  /* activity type cards */
  typeToggle: { flexDirection: 'row', padding: 4, borderRadius: 999, backgroundColor: '#f1f5f9' },
  typeHalf: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  typeHalfPressed: { backgroundColor: '#e2e8f0' },
  typeHalfText: { flexShrink: 1, fontSize: 14.5, fontWeight: '700', color: LABEL },
  typeHalfTextActive: { color: '#fff' },
  typeDesc: { marginTop: 8, marginLeft: 6, fontSize: 12.5, color: '#64748b' },
  typeIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  /* fields */
  label: { fontSize: 13, fontWeight: '700', color: LABEL, marginBottom: 8 },
  required: { color: '#ef4444' },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 50,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: FIELD_BG,
  },
  fieldGap: { marginBottom: 18 },
  fieldPressed: { backgroundColor: '#f1f5f9' },
  fieldFocused: { borderColor: PRIMARY, backgroundColor: '#fff', boxShadow: '0px 0px 0px 3px rgba(25,118,210,0.12)' },
  fieldInput: { flex: 1, minHeight: 48, fontSize: 15.5, color: HEADING },
  fieldText: { flex: 1, fontSize: 15.5, color: HEADING },
  placeholder: { color: MUTED },
  createLink: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36, marginTop: 6, alignSelf: 'flex-start' },
  createLinkText: { fontSize: 14, fontWeight: '700', color: LINK },

  /* schedule */
  scheduleCard: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  scheduleTitle: { fontSize: 15, fontWeight: '800', color: HEADING },
  scheduleText: { marginTop: 2, fontSize: 13.5, fontWeight: '600', color: SCHEDULE_ACCENT },
  schedulePill: {
    minHeight: 34,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: SCHEDULE_ACCENT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  schedulePillText: { color: '#fff', fontSize: 13.5, fontWeight: '700' },

  /* procedure / roles segmented control */
  segment: { flexDirection: 'row', padding: 4, marginBottom: 16, borderRadius: 12, backgroundColor: '#f1f5f9' },
  segmentButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 40,
    borderRadius: 9,
  },
  segmentButtonActive: { backgroundColor: '#fff', boxShadow: '0px 1px 4px rgba(15,23,42,0.12)' },
  segmentText: { fontSize: 14.5, fontWeight: '700' },
  countBadge: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadgeActive: { backgroundColor: PRIMARY },
  countText: { fontSize: 12, fontWeight: '700', color: '#64748b' },
  countTextActive: { color: '#fff' },

  tip: { flex: 1, fontSize: 13, color: MUTED },

  /* roles chips */
  rolesHint: { fontSize: 13.5, color: '#64748b', marginBottom: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: '100%',
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: FIELD_BG,
  },
  chipSelected: { borderColor: PRIMARY, backgroundColor: PRIMARY },
  chipPressed: { opacity: 0.8 },
  chipText: { flexShrink: 1, fontSize: 14, fontWeight: '600', color: LABEL },
  chipTextSelected: { color: '#fff' },
  emptyRoles: { alignItems: 'center', gap: 8, paddingVertical: 32 },
  noOptions: { color: '#64748b', fontSize: 14, textAlign: 'center' },

  /* bottom action bar */
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: CARD_BORDER,
    backgroundColor: '#fff',
    boxShadow: '0px -4px 12px rgba(15,23,42,0.06)',
  },
  footerCompact: { paddingHorizontal: 14, paddingVertical: 10 },
  footerText: { flex: 1, fontSize: 14, color: '#64748b' },
  footerButtons: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  footerButtonsCompact: { flex: 1 },
  outlineButton: {
    minHeight: 46,
    paddingHorizontal: 22,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlinePressed: { backgroundColor: '#f1f5f9' },
  outlineText: { fontSize: 15, fontWeight: '700', color: LABEL },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 46,
    minWidth: 46,
    paddingHorizontal: 12,
    borderRadius: 12,
    justifyContent: 'center',
    backgroundColor: 'rgba(211,47,47,0.08)',
  },
  deletePressed: { backgroundColor: 'rgba(211,47,47,0.16)' },
  deleteText: { fontSize: 15, fontWeight: '700', color: '#d32f2f' },
  primaryButton: {
    flexDirection: 'row',
    gap: 6,
    minHeight: 46,
    minWidth: 120,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 4px 10px rgba(25,118,210,0.3)',
  },
  primaryButtonCompact: { flex: 2, minWidth: 0 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
