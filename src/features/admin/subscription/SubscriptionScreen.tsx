import { useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { OptionSheet } from '@/components/OptionSheet';
import { Pressable } from '@/components/Pressable';
import { RazorpayCheckout } from '@/components/RazorpayCheckout';
import type { RazorpayOptions, RazorpaySuccess } from '@/components/razorpayTypes';
import { Toast, type ToastSeverity, type ToastState } from '@/components/Toast';
import { useWallet } from '@/context/WalletContext';
import { PAGE_BG } from '@/features/admin/departments/departmentShared';
import { OFFLINE_NOTE } from '@/features/admin/routines/routineShared';
import { AllAgentsCard, ExpiredAgentsCard, StatCards } from '@/features/admin/subscription/AgentTables';
import { DeactivateDialog, OrderSummary, PlanDialog } from '@/features/admin/subscription/RenewalDialogs';
import {
  C,
  OFFLINE_AGENTS,
  OFFLINE_QUOTE,
  STATUS_CONFIG,
  SUB_API,
  SUB_ICONS,
  TABS,
  formatDate,
  getExpiryStatus,
  styles,
  type AgentUser,
  type ExpiryStatus,
  type OrderItem,
  type Plan,
  type RefundQuote,
  type SubTab,
} from '@/features/admin/subscription/subscriptionShared';
import api, { ApiError, isApiConfigured } from '@/services/api';
import { fmtCoins } from '@/utils/coins';

/**
 * Admin › Subscription: Configure Agent, Assign Agents and Renewal tabs.
 * `?tab=configure|assign|renew` picks the tab, as on the web (Roles' Subscribe
 * button opens `?tab=configure&roleId=…`).
 */
export default function SubscriptionScreen() {
  const { width } = useWindowDimensions();
  const isMobile = width < 600;
  const { tab: requested, roleId } = useLocalSearchParams<{ tab?: string; roleId?: string }>();
  // Configure Agent / Assign Agents are not ported yet, so the page opens on Renewal unless a tab is asked for.
  const [tab, setTab] = useState<SubTab>(TABS.some((t) => t.key === requested) ? (requested as SubTab) : 'renew');

  const [snackbar, setSnackbar] = useState<ToastState>({ open: false, message: '', severity: 'success' });
  const showMsg = useCallback(
    (message: string, severity: ToastSeverity = 'success') => setSnackbar({ open: true, message, severity }),
    [],
  );
  const closeSnackbar = useCallback(() => setSnackbar((s) => ({ ...s, open: false })), []);

  return (
    <View style={[styles.flex, { backgroundColor: PAGE_BG }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={{ paddingHorizontal: isMobile ? 14 : 28, paddingTop: 12, paddingBottom: 48 }}
          keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <SymbolView name={SUB_ICONS.renew} size={22} tintColor="#fff" />
            </View>
            <View style={styles.flex}>
              <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.3}>
                Subscription
              </Text>
              <Text style={styles.subtitle} maxFontSizeMultiplier={1.3}>
                Configure, assign and renew your agents in one place
              </Text>
            </View>
          </View>

          <View style={styles.tabsBar}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="tablist">
              {TABS.map(({ key, label, icon }) => {
                const active = key === tab;
                const color = active ? C.primary : C.muted;
                return (
                  <Pressable
                    key={key}
                    onPress={() => setTab(key)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    style={({ pressed }) => [styles.tab, pressed && styles.pressed]}>
                    <View style={{ width: 18, height: 18 }}>
                      <SymbolView name={icon} size={18} tintColor={color} />
                    </View>
                    <Text style={[styles.tabText, { color }]} maxFontSizeMultiplier={1.3}>
                      {label}
                    </Text>
                    {active ? <View style={[styles.tabIndicator, { backgroundColor: C.primary }]} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {tab === 'renew' ? (
            <RenewalPanel showMsg={showMsg} />
          ) : (
            <ComingSoon tab={tab} roleId={tab === 'configure' ? roleId : undefined} />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
      <Toast {...snackbar} onClose={closeSnackbar} duration={6000} />
    </View>
  );
}

/** Configure Agent / Assign Agents: their web screens (AgentConfiguration, AccessController) are not ported yet. */
function ComingSoon({ tab, roleId }: { tab: SubTab; roleId?: string }) {
  const t = TABS.find((x) => x.key === tab)!;
  return (
    <View style={styles.placeholder}>
      <SymbolView name={t.icon} size={32} tintColor={C.primary} />
      <Text style={styles.placeholderTitle} maxFontSizeMultiplier={1.3}>
        {t.label}
      </Text>
      <Text style={styles.placeholderText} maxFontSizeMultiplier={1.4}>
        {roleId
          ? 'Your role was saved. Configuring its agent is not available in the mobile app yet — please continue on the web.'
          : `${t.label} is not available in the mobile app yet — please use the web for now. Renewal works here.`}
      </Text>
    </View>
  );
}

/* ─── Renewal tab ─── */

const errorMessage = (e: unknown, fallback: string) =>
  (e instanceof ApiError ? e.data?.message : undefined) || fallback;

type Checkout = { options: RazorpayOptions; orderId: string; items: OrderItem[] };

/** Renewal tab: every agent with its expiry, deactivate + refund, and renewing expired agents via Razorpay. */
function RenewalPanel({ showMsg }: { showMsg: (message: string, severity?: ToastSeverity) => void }) {
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const wallet = useWallet();

  /* ── agents ── */
  const [rawUsers, setRawUsers] = useState<AgentUser[]>(isApiConfigured ? [] : OFFLINE_AGENTS);
  const [loading, setLoading] = useState(isApiConfigured);
  const fetchUsers = useCallback(async () => {
    if (!isApiConfigured) return;
    try {
      const r = await api.get<{ data?: AgentUser[] } | AgentUser[]>(SUB_API.users);
      const list = Array.isArray(r.data) ? r.data : r.data?.data;
      setRawUsers(Array.isArray(list) ? list : []);
    } catch {
      showMsg('Failed to fetch users', 'error');
    } finally {
      setLoading(false);
    }
  }, [showMsg]);
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Everyone except admins; "users" are the ones whose subscription has run out.
  const allUsers = useMemo(() => rawUsers.filter((u) => u.role !== 'admin'), [rawUsers]);
  const users = useMemo(() => {
    const now = Date.now();
    return allUsers.filter((u) => u.expiresAt && new Date(u.expiresAt).getTime() < now);
  }, [allUsers]);

  /* ── filters ── */
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ExpiryStatus>('all');
  const [agentFilter, setAgentFilter] = useState('all');
  const [picker, setPicker] = useState<'agent' | 'status' | null>(null);
  const agentNames = useMemo(
    () =>
      [...new Set(allUsers.map((u) => u.designation).filter((d): d is string => !!d))].sort((a, b) =>
        a.localeCompare(b),
      ),
    [allUsers],
  );
  const query = search.trim().toLowerCase();
  const filteredUsers = allUsers.filter((u) => {
    if (agentFilter !== 'all' && u.designation !== agentFilter) return false;
    if (statusFilter !== 'all' && getExpiryStatus(u.expiresAt, u.deactivatedAt) !== statusFilter) return false;
    if (!query) return true;
    return [u.orgEmail, u.designation, u.expiresAt ? formatDate(u.expiresAt) : ''].some((v) =>
      String(v || '')
        .toLowerCase()
        .includes(query),
    );
  });
  const filtersActive = !!query || statusFilter !== 'all' || agentFilter !== 'all';
  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setAgentFilter('all');
  };

  /* ── plans + selection ── */
  const [selectedPlans, setSelectedPlans] = useState<Record<string, Plan>>({});
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [planFor, setPlanFor] = useState<AgentUser | null | undefined>(undefined); // undefined = dialog closed

  const assignPlan = (plan: Plan) => {
    if (planFor) {
      setSelectedPlans((prev) => ({ ...prev, [planFor.id]: plan }));
      setSelectedIds((prev) => (prev.includes(planFor.id) ? prev : [...prev, planFor.id]));
    } else if (selectedIds.length) {
      setSelectedPlans((prev) => ({ ...prev, ...Object.fromEntries(selectedIds.map((id) => [id, plan])) }));
    }
    setPlanFor(undefined);
    showMsg(`${plan.duration} plan selected!`);
  };
  const deselectPlan = (id: string) => {
    setSelectedPlans(({ [id]: _removed, ...rest }) => rest);
    setSelectedIds((prev) => prev.filter((x) => x !== id));
  };

  const items: OrderItem[] = selectedIds.flatMap((id) => {
    const user = allUsers.find((u) => u.id === id);
    const plan = selectedPlans[id];
    if (!user || !plan) return [];
    return [
      {
        userId: id,
        userBotId: user.id,
        roleId: user.roleId,
        designation: user.designation,
        email: user.orgEmail,
        planDuration: plan.duration,
        planPrice: plan.price,
      },
    ];
  });
  const totalCost = items.reduce((sum, i) => sum + i.planPrice, 0);

  /* ── deactivate ── */
  const [deactivateTarget, setDeactivateTarget] = useState<AgentUser | null>(null);
  const [refundQuote, setRefundQuote] = useState<RefundQuote | null>(null);
  const [quoteError, setQuoteError] = useState('');
  const [deactivating, setDeactivating] = useState(false);

  const openDeactivate = async (user: AgentUser) => {
    setDeactivateTarget(user);
    setRefundQuote(null);
    setQuoteError('');
    if (!isApiConfigured) {
      setRefundQuote(OFFLINE_QUOTE);
      return;
    }
    try {
      const r = await api.get<{ data?: RefundQuote }>(SUB_API.deactivationQuote(user.id));
      setRefundQuote(r.data?.data ?? null);
      if (!r.data?.data) setQuoteError('Could not work out the refund.');
    } catch (e) {
      setQuoteError(errorMessage(e, 'Could not work out the refund.'));
    }
  };
  const closeDeactivate = () => {
    if (deactivating) return;
    setDeactivateTarget(null);
    setRefundQuote(null);
    setQuoteError('');
  };
  const confirmDeactivate = async () => {
    if (!deactivateTarget) return;
    if (!isApiConfigured) {
      const at = new Date().toISOString();
      setRawUsers((prev) =>
        prev.map((u) =>
          u.id === deactivateTarget.id
            ? { ...u, expiresAt: at, deactivatedAt: at, refundedAmount: refundQuote?.amount }
            : u,
        ),
      );
      setDeactivateTarget(null);
      showMsg(OFFLINE_NOTE, 'warning');
      return;
    }
    setDeactivating(true);
    try {
      const res = await api.post<{ data?: { refunded?: number } }>(SUB_API.deactivate(deactivateTarget.id));
      const refunded = res.data?.data?.refunded || 0;
      showMsg(refunded > 0 ? `Agent deactivated. ${fmtCoins(refunded)} added to your wallet.` : 'Agent deactivated.');
      setDeactivateTarget(null);
      setRefundQuote(null);
      wallet?.refresh?.();
      fetchUsers();
    } catch (e) {
      showMsg(errorMessage(e, 'Could not deactivate the agent.'), 'error');
    } finally {
      setDeactivating(false);
    }
  };

  /* ── Razorpay ── */
  const [paying, setPaying] = useState(false);
  const [checkout, setCheckout] = useState<Checkout | null>(null);

  const handlePay = async () => {
    if (!items.length) return;
    if (!isApiConfigured) {
      showMsg(OFFLINE_NOTE, 'warning');
      return;
    }
    setPaying(true);
    try {
      const order = await api.post<{ orderId: string; amount: number; currency: string; key: string }>(
        SUB_API.createOrder,
        {
          amount: totalCost,
          currency: 'INR',
          agents: items.map((i) => ({
            agentId: i.roleId,
            designation: i.designation,
            quantity: 1,
            planDuration: i.planDuration,
            planPrice: i.planPrice,
          })),
        },
      );
      const { orderId, amount, currency, key } = order.data;
      setCheckout({
        orderId,
        items,
        options: {
          key,
          amount,
          currency,
          name: 'Agent Renewal',
          description: 'Renew Assigned Agents',
          order_id: orderId,
          theme: { color: C.primary },
        },
      });
    } catch {
      showMsg('Failed to initiate payment.', 'error');
    } finally {
      setPaying(false);
    }
  };

  const onPaid = async (response: RazorpaySuccess) => {
    const paid = checkout;
    setCheckout(null);
    if (!paid) return;
    showMsg('Verifying payment...', 'info');
    try {
      await api.post(SUB_API.verifyRenewal, {
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature,
        renewals: paid.items.map((i) => ({
          userBotId: i.userBotId,
          roleId: i.roleId,
          planDuration: i.planDuration,
          planPrice: i.planPrice,
        })),
      });
      showMsg('Agents renewed successfully!');
      setSelectedPlans({});
      setSelectedIds([]);
      fetchUsers();
    } catch {
      showMsg('Verification failed.', 'error');
    }
  };
  const onDismiss = async () => {
    const orderId = checkout?.orderId;
    setCheckout(null);
    if (orderId) await api.post(SUB_API.cancelPayment, { razorpay_order_id: orderId }).catch(() => {});
    showMsg('Payment cancelled', 'warning');
  };
  const onFailed = async (error: { code?: string; description?: string }) => {
    if (checkout) {
      await api
        .post(SUB_API.paymentFailed, {
          razorpay_order_id: checkout.orderId,
          error: { code: error.code, description: error.description },
        })
        .catch(() => {});
    }
    showMsg(`Payment Failed: ${error.description || 'Unknown error'}`, 'error');
  };

  if (loading) {
    return (
      <View style={{ paddingVertical: 48, alignItems: 'center' }}>
        <ActivityIndicator color={C.primary} size="large" />
      </View>
    );
  }

  const summary = items.length ? (
    <OrderSummary items={items} total={totalCost} paying={paying} onPay={handlePay} />
  ) : null;

  return (
    <View>
      <StatCards total={allUsers.length} expired={users.length} />

      <View style={wide ? { flexDirection: 'row', gap: 24, alignItems: 'flex-start' } : { gap: 20 }}>
        <View style={wide ? { flex: 3, minWidth: 0 } : undefined}>
          <AllAgentsCard
            total={allUsers.length}
            rows={filteredUsers}
            search={search}
            onSearch={setSearch}
            agentLabel={agentFilter === 'all' ? 'All agents' : agentFilter}
            statusLabel={statusFilter === 'all' ? 'All statuses' : STATUS_CONFIG[statusFilter].label}
            onPickAgent={() => setPicker('agent')}
            onPickStatus={() => setPicker('status')}
            filtersActive={filtersActive}
            onClear={clearFilters}
            onDeactivate={openDeactivate}
          />
          <ExpiredAgentsCard
            users={users}
            selectedIds={selectedIds}
            plans={selectedPlans}
            onToggle={(id) =>
              setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
            }
            onToggleAll={() => setSelectedIds((prev) => (prev.length === users.length ? [] : users.map((u) => u.id)))}
            onPlanForSelected={() => setPlanFor(null)}
            onSelectPlan={(u) => setPlanFor(u)}
            onRemovePlan={deselectPlan}
          />
        </View>
        {summary ? <View style={wide ? { width: 300 } : undefined}>{summary}</View> : null}
      </View>

      <OptionSheet
        visible={picker === 'agent'}
        title="Agent"
        options={[{ key: 'all', label: 'All agents' }, ...agentNames.map((n) => ({ key: n, label: n }))]}
        selected={[agentFilter]}
        color={C.primary}
        searchPlaceholder="Search agents…"
        emptyText="No agents"
        onToggle={(key) => {
          setAgentFilter(key);
          setPicker(null);
        }}
        onClose={() => setPicker(null)}
      />
      <OptionSheet
        visible={picker === 'status'}
        title="Status"
        options={[
          { key: 'all', label: 'All statuses' },
          ...(Object.keys(STATUS_CONFIG) as ExpiryStatus[]).map((k) => ({ key: k, label: STATUS_CONFIG[k].label })),
        ]}
        selected={[statusFilter]}
        color={C.primary}
        emptyText="No statuses"
        onToggle={(key) => {
          setStatusFilter(key as 'all' | ExpiryStatus);
          setPicker(null);
        }}
        onClose={() => setPicker(null)}
      />

      <DeactivateDialog
        target={deactivateTarget}
        quote={refundQuote}
        error={quoteError}
        busy={deactivating}
        onClose={closeDeactivate}
        onConfirm={confirmDeactivate}
      />
      <PlanDialog visible={planFor !== undefined} onPick={assignPlan} onClose={() => setPlanFor(undefined)} />
      <RazorpayCheckout
        options={checkout?.options ?? null}
        onSuccess={onPaid}
        onDismiss={onDismiss}
        onFailed={onFailed}
        onError={(message) => {
          setCheckout(null);
          showMsg(message, 'error');
        }}
      />
    </View>
  );
}
