import { StyleSheet } from 'react-native';

import { C } from '@/features/admin/orgProfile/orgProfileShared';

/** Styles of the Organization Profile page and its hero banner / templates card. */
export const styles = StyleSheet.create({
  flex: { flex: 1 },
  page: {
    flex: 1,
    backgroundColor: C.pageBg,
  },
  pageContent: {
    alignItems: 'center',
  },
  column: {
    width: '100%',
    maxWidth: 860,
    gap: 20,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 4,
  },
  heroCircle: {
    position: 'absolute',
    borderRadius: 999,
  },
  heroCircleTop: {
    top: -50,
    right: -50,
    width: 220,
    height: 220,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  heroCircleBottom: {
    bottom: -70,
    left: 80,
    width: 180,
    height: 180,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  avatarWrap: {
    width: 88,
    height: 88,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: C.accent,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    boxShadow: '0px 6px 24px rgba(0,0,0,0.35)',
  },
  avatarLetter: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '800',
  },
  cameraBadge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.accent,
    borderWidth: 2,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadgePressed: {
    backgroundColor: '#2b6cb0',
  },
  heroText: {
    flex: 1,
  },
  heroTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 31,
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 14,
    marginTop: 4,
  },
  logoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    maxWidth: '100%',
    marginTop: 12,
    paddingLeft: 10,
    paddingRight: 6,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  logoChipText: {
    color: '#fff',
    fontSize: 13,
    flexShrink: 1,
  },
  pills: {
    gap: 8,
    alignItems: 'flex-end',
  },
  pill: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  overline: {
    color: C.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  toggleGroup: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    maxWidth: '100%',
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    padding: 4,
    marginBottom: 20,
  },
  toggle: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
    flexShrink: 1,
  },
  toggleSelected: {
    backgroundColor: '#fff',
    boxShadow: '0px 1px 4px rgba(0,0,0,0.12)',
  },
  toggleText: {
    color: C.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  toggleTextSelected: {
    color: C.teal,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 16,
  },
  certBlock: {
    marginTop: 20,
  },
  certOverline: {
    marginBottom: 12,
  },
  stack12: {
    gap: 12,
  },
  stack16: {
    gap: 16,
  },
  testRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
    marginTop: 20,
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 36,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
  },
  testText: {
    fontSize: 13,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.6,
  },
  caption: {
    fontSize: 12,
  },
  uploading: {
    color: C.textDisabled,
    marginTop: 8,
  },
  templateActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 8,
  },
  textButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 32,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  textButtonLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  saveRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: 4,
  },
});
