import type { SymbolViewProps } from 'expo-symbols';
import { StyleSheet } from 'react-native';

type IconName = SymbolViewProps['name'];
const icon = (ios: string, android: string) => ({ ios, android, web: android }) as IconName;

/* ─── design tokens (the web's `C`) ─── */
export const C = {
  navy: '#0a1628',
  primary: '#185FA5',
  accent: '#378ADD',
  border: '#e2e8f0',
  green: '#16a34a',
  orange: '#ea580c',
  red: '#dc2626',
  muted: '#64748b',
  surface: '#f8fafc',
};

export const SUB_ICONS = {
  renew: icon('arrow.triangle.2.circlepath', 'autorenew'),
  robot: icon('cpu', 'smart_toy'),
  shield: icon('lock.shield', 'security'),
  people: icon('person.2.fill', 'people_alt'),
  checkCircle: icon('checkmark.circle', 'check_circle_outline'),
  warning: icon('exclamationmark.triangle', 'warning_amber'),
  power: icon('power', 'power_settings_new'),
  boxOn: icon('checkmark.square.fill', 'check_box'),
  boxOff: icon('square', 'check_box_outline_blank'),
  boxSome: icon('minus.square.fill', 'indeterminate_check_box'),
  search: icon('magnifyingglass', 'search'),
  close: icon('xmark', 'close'),
  expand: icon('chevron.down', 'expand_more'),
};

export type SubTab = 'configure' | 'assign' | 'renew';
export const TABS: { key: SubTab; label: string; icon: IconName }[] = [
  { key: 'configure', label: 'Configure Agent', icon: SUB_ICONS.robot },
  { key: 'assign', label: 'Assign Agents', icon: SUB_ICONS.shield },
  { key: 'renew', label: 'Renewal', icon: SUB_ICONS.renew },
];

/* ─── API ───
 * Known from the web page: deactivate, Razorpay order / verify / cancel / failed.
 * `users` and `deactivationQuote` come from the web's queries/adminQueries.js
 * (useUserList, deactivationQuoteQuery), which was not shared: these two paths
 * are assumptions — change them to the real ones.
 */
export const SUB_API = {
  users: '/admin/users',
  deactivationQuote: (id: string) => `/admin/agents/${id}/deactivation-quote`,
  deactivate: (id: string) => `/admin/agents/${id}/deactivate`,
  createOrder: '/admin/create-razorpay-order',
  verifyRenewal: '/admin/verify-renewal-payment',
  cancelPayment: '/admin/cancel-razorpay-payment',
  paymentFailed: '/admin/payment-failed',
};

/* ─── types ─── */
export type AgentUser = {
  id: string;
  role?: string;
  roleId?: string;
  designation?: string;
  orgEmail?: string;
  expiresAt?: string | null;
  deactivatedAt?: string | null;
  refundedAmount?: number;
};

export type Plan = { duration: string; price: number; isTest?: boolean };

export type RefundQuote = {
  planDuration?: string;
  price: number;
  priceSource?: string;
  paidAt?: string;
  perDay: number;
  usedDays: number;
  planDays: number;
  remainingDays: number;
  amount: number;
};

export type OrderItem = {
  userId: string;
  userBotId: string;
  roleId?: string;
  designation?: string;
  email?: string;
  planDuration: string;
  planPrice: number;
};

/* ─── plans ─── */
export const TEST_PLAN_DURATION_DAYS = process.env.EXPO_PUBLIC_TEST_PLAN_DURATION || '60';
export const PLANS: Plan[] = [
  { duration: '1 month', price: 3000 },
  { duration: '3 months', price: 6000 },
  { duration: '1 year', price: 12000 },
  { duration: `${TEST_PLAN_DURATION_DAYS} days`, price: 1, isTest: true },
];

export const PRICE_SOURCE_LABEL: Record<string, string> = {
  'wallet-purchase': 'Wallet purchase',
  'razorpay-payment': 'Razorpay payment',
  renewal: 'Renewal',
  recorded: 'Purchase',
  estimate: 'Estimated',
  unknown: 'Not found',
};

/* ─── status ─── */
export type ExpiryStatus = 'active' | 'soon' | 'expired' | 'deactivated' | 'unknown';
export const STATUS_CONFIG: Record<ExpiryStatus, { label: string; color: string }> = {
  active: { label: 'Active', color: C.green },
  soon: { label: 'Expiring Soon', color: C.orange },
  expired: { label: 'Expired', color: C.red },
  deactivated: { label: 'Deactivated', color: C.muted },
  unknown: { label: 'No Expiry', color: C.muted },
};

export function getExpiryStatus(expiresAt?: string | null, deactivatedAt?: string | null): ExpiryStatus {
  if (!expiresAt) return 'unknown';
  const now = Date.now();
  const exp = new Date(expiresAt).getTime();
  if (exp < now) return deactivatedAt ? 'deactivated' : 'expired';
  if (exp - now < 30 * 24 * 60 * 60 * 1000) return 'soon';
  return 'active';
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n: number) => String(n).padStart(2, '0');

/** "05 Mar 2026" — the web's en-IN date (built by hand: Hermes' Intl differs between phones). */
export function formatDay(date: string | Date) {
  const d = new Date(date);
  return `${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "05 Mar 2026, 04:30 pm" */
export function formatDate(date: string | Date) {
  const d = new Date(date);
  const h = d.getHours() % 12 || 12;
  return `${formatDay(d)}, ${pad(h)}:${pad(d.getMinutes())} ${d.getHours() < 12 ? 'am' : 'pm'}`;
}

/* ─── stand-in data while EXPO_PUBLIC_API_URL is unset ─── */
const daysFromNow = (n: number) => new Date(Date.now() + n * 86400000).toISOString();
export const OFFLINE_AGENTS: AgentUser[] = [
  {
    id: 'off-1',
    roleId: 'r1',
    designation: 'Accounts Executive',
    orgEmail: 'accounts@example.com',
    expiresAt: daysFromNow(120),
  },
  {
    id: 'off-2',
    roleId: 'r2',
    designation: 'Sales Executive',
    orgEmail: 'sales@example.com',
    expiresAt: daysFromNow(12),
  },
  { id: 'off-3', roleId: 'r3', designation: 'HR Associate', orgEmail: 'hr@example.com', expiresAt: daysFromNow(-5) },
  {
    id: 'off-4',
    roleId: 'r4',
    designation: 'Finance Manager',
    orgEmail: 'finance@example.com',
    expiresAt: daysFromNow(-20),
    deactivatedAt: daysFromNow(-20),
    refundedAmount: 450,
  },
];

export const OFFLINE_QUOTE: RefundQuote = {
  planDuration: '3 months',
  price: 6000,
  priceSource: 'wallet-purchase',
  paidAt: daysFromNow(-30),
  perDay: 6000 / 90,
  usedDays: 30,
  planDays: 90,
  remainingDays: 60,
  amount: 4000,
};

/* ─── styles ─── */

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  bold: { fontWeight: '700', color: C.navy },

  /* page header + tabs */
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 18, paddingTop: 4 },
  headerIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 18, fontWeight: '800', color: C.navy },
  subtitle: { fontSize: 12, color: C.muted, marginTop: 2 },
  tabsBar: { borderBottomWidth: 1, borderBottomColor: C.border, marginBottom: 20 },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, height: 44 },
  tabText: { fontSize: 13.5, fontWeight: '600', color: C.muted },
  tabIndicator: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 3,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },

  /* placeholder tab */
  placeholder: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  placeholderTitle: { fontSize: 15, fontWeight: '700', color: C.navy, textAlign: 'center' },
  placeholderText: { fontSize: 13, color: C.muted, textAlign: 'center', lineHeight: 19 },

  /* stat cards */
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  stat: {
    flexGrow: 1,
    flexBasis: 150,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: C.border,
    borderLeftWidth: 4,
  },
  statCount: { fontSize: 24, fontWeight: '800' },
  statLabel: { fontSize: 11, color: C.muted, marginTop: 2 },

  /* cards */
  card: { borderWidth: 1, borderColor: C.border, borderRadius: 14, backgroundColor: '#fff', overflow: 'hidden' },
  cardHead: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    backgroundColor: C.surface,
  },
  cardTitle: { fontSize: 13, fontWeight: '700', color: C.navy },
  cardSub: { fontSize: 11, color: C.muted, marginTop: 2 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 14 },
  search: {
    flexGrow: 1,
    flexBasis: 240,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.23)',
    backgroundColor: '#fff',
  },
  searchInput: { flex: 1, fontSize: 13, color: C.navy, paddingVertical: 0 },
  select: {
    flexGrow: 1,
    flexBasis: 140,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.23)',
    backgroundColor: '#fff',
  },
  selectLabel: { fontSize: 10, color: C.muted },
  selectValue: { fontSize: 13, color: C.navy },
  clear: { fontSize: 12, color: C.muted, fontWeight: '600', paddingHorizontal: 6, paddingVertical: 8 },
  showing: { fontSize: 11.5, color: C.muted, marginLeft: 'auto' },
  empty: { paddingVertical: 32, alignItems: 'center', gap: 6 },
  emptyText: { fontSize: 13, color: C.muted, textAlign: 'center', paddingHorizontal: 16 },

  /* rows */
  row: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#eef2f6', gap: 6 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowEmail: { flex: 1, fontSize: 13, color: C.navy, fontWeight: '600' },
  rowMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, rowGap: 6 },
  rowAgent: { fontSize: 12.5, color: C.muted },
  rowDate: { fontSize: 12, color: C.muted },
  rowFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 8 },
  muted: { fontSize: 11.5, color: C.muted },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  pillDot: { width: 5, height: 5, borderRadius: 3 },
  pillText: { fontSize: 11, fontWeight: '600' },

  /* buttons */
  outlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  outlineBtnText: { fontSize: 12, fontWeight: '600' },
  containedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: C.primary,
  },
  containedBtnText: { fontSize: 12, fontWeight: '600', color: '#fff' },
  pressed: { opacity: 0.75 },

  /* expired card */
  expiredCard: { borderColor: `${C.red}30`, marginTop: 20 },
  expiredHead: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: `${C.red}20`,
    backgroundColor: '#fff5f5',
    gap: 10,
  },
  expiredTitleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  expiredTitle: { fontSize: 13, fontWeight: '700', color: C.red },
  countBadge: {
    paddingHorizontal: 9,
    paddingVertical: 1,
    borderRadius: 20,
    backgroundColor: `${C.red}20`,
    marginLeft: 6,
  },
  countBadgeText: { fontSize: 11, fontWeight: '700', color: C.red },
  selectAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: C.surface,
  },
  selectAllText: { fontSize: 11, fontWeight: '700', color: C.muted, letterSpacing: 0.5 },
  rowSelected: { backgroundColor: '#fff0f0' },
  planChip: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, backgroundColor: `${C.primary}15` },
  planChipText: { fontSize: 12, fontWeight: '700', color: C.primary },

  /* order summary */
  summary: { borderWidth: 1, borderColor: C.border, borderRadius: 14, backgroundColor: '#fff', overflow: 'hidden' },
  summaryHead: { paddingHorizontal: 20, paddingVertical: 16, backgroundColor: C.navy },
  summaryTitle: { fontSize: 14, fontWeight: '700', color: '#fff' },
  summarySub: { fontSize: 11, color: 'rgba(255,255,255,0.55)', marginTop: 2 },
  summaryBody: { padding: 20 },
  summaryItem: { paddingBottom: 12, marginBottom: 12, borderBottomWidth: 1, borderBottomColor: C.border },
  summaryEmail: { fontSize: 13, fontWeight: '600', color: C.navy, marginBottom: 4 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  summaryPrice: { fontSize: 13, fontWeight: '700', color: C.navy },
  totalRow: { marginTop: 8, paddingTop: 16, borderTopWidth: 2, borderTopColor: C.border },
  totalLabel: { fontSize: 13, fontWeight: '600', color: C.muted },
  totalValue: { fontSize: 20, fontWeight: '800', color: C.navy },
  payBtn: {
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: C.orange,
    alignItems: 'center',
    shadowColor: C.orange,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  payBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },

  /* dialogs */
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 16 },
  dialog: {
    backgroundColor: '#fff',
    borderRadius: 14,
    maxHeight: '90%',
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    overflow: 'hidden',
  },
  dialogTitle: { fontSize: 16, fontWeight: '800', color: C.navy },
  dialogBody: { padding: 20 },
  dialogText: { fontSize: 13, color: C.muted, lineHeight: 19, marginBottom: 14 },
  dialogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingBottom: 18,
  },
  textBtn: { paddingHorizontal: 12, paddingVertical: 8 },
  textBtnText: { fontSize: 13, fontWeight: '600', color: C.muted },
  quoteBox: { borderWidth: 1, borderColor: C.border, borderRadius: 8, padding: 14, backgroundColor: C.surface },
  quoteRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 3 },
  quoteKey: { fontSize: 13, color: C.muted },
  quoteVal: { fontSize: 13, fontWeight: '600', color: C.navy, flexShrink: 1, textAlign: 'right' },
  divider: { height: 1, backgroundColor: C.border, marginVertical: 10 },
  refund: { fontSize: 20, fontWeight: '800', color: C.green },
  note: { fontSize: 11.5, color: C.muted, marginTop: 8 },
  errorBox: { borderRadius: 8, padding: 12, backgroundColor: '#fdeded' },
  errorText: { fontSize: 13, color: '#5f2120' },
  dangerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: '#d32f2f',
  },
  disabled: { backgroundColor: 'rgba(0,0,0,0.12)' },

  /* plan dialog */
  planHead: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
    backgroundColor: C.surface,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  center: { textAlign: 'center' },
  planGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, padding: 20 },
  planCard: {
    flexGrow: 1,
    flexBasis: 200,
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: C.border,
    backgroundColor: '#fff',
  },
  planCardPressed: { borderColor: C.primary, transform: [{ translateY: -2 }] },
  testBadge: {
    paddingHorizontal: 12,
    paddingVertical: 2,
    borderRadius: 20,
    backgroundColor: `${C.orange}15`,
    marginBottom: 8,
  },
  testBadgeText: { fontSize: 10, fontWeight: '700', color: C.orange, letterSpacing: 0.5 },
  planDuration: { fontSize: 11, fontWeight: '700', color: C.muted, letterSpacing: 0.5 },
  planPrice: { fontSize: 34, fontWeight: '900', color: C.primary, marginTop: 8 },
  planNote: { fontSize: 12, color: C.muted, marginTop: 10 },
  planCancel: {
    alignSelf: 'center',
    marginBottom: 20,
    paddingHorizontal: 28,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: C.border,
  },
});
