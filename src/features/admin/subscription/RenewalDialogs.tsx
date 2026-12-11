import { SymbolView } from 'expo-symbols';
import { ActivityIndicator, Modal, ScrollView, Text, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import {
  C,
  PLANS,
  PRICE_SOURCE_LABEL,
  SUB_ICONS,
  TEST_PLAN_DURATION_DAYS,
  formatDay,
  type AgentUser,
  type OrderItem,
  type Plan,
  styles,
  type RefundQuote,
} from '@/features/admin/subscription/subscriptionShared';
import { fmtCoins } from '@/utils/coins';

/* ─── Order Summary ─── */

export function OrderSummary({
  items,
  total,
  paying,
  onPay,
}: {
  items: OrderItem[];
  total: number;
  paying: boolean;
  onPay: () => void;
}) {
  return (
    <View style={styles.summary}>
      <View style={styles.summaryHead}>
        <Text style={styles.summaryTitle} maxFontSizeMultiplier={1.3}>
          Order Summary
        </Text>
        <Text style={styles.summarySub} maxFontSizeMultiplier={1.3}>
          {items.length} agent{items.length > 1 ? 's' : ''} selected
        </Text>
      </View>
      <View style={styles.summaryBody}>
        {items.map((item, i) => (
          <View key={item.userId} style={i < items.length - 1 ? styles.summaryItem : { marginBottom: 12 }}>
            <Text style={styles.summaryEmail} numberOfLines={1} maxFontSizeMultiplier={1.3}>
              {item.email}
            </Text>
            <View style={styles.between}>
              <Text style={[styles.rowAgent, styles.flex]} maxFontSizeMultiplier={1.3}>
                {item.designation} · {item.planDuration}
              </Text>
              <Text style={styles.summaryPrice} maxFontSizeMultiplier={1.3}>
                ₹{item.planPrice}
              </Text>
            </View>
          </View>
        ))}
        <View style={[styles.between, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue} maxFontSizeMultiplier={1.2}>
            ₹{total}
          </Text>
        </View>
        <Pressable
          onPress={onPay}
          disabled={paying}
          accessibilityRole="button"
          accessibilityState={{ disabled: paying, busy: paying }}
          style={({ pressed }) => [styles.payBtn, (pressed || paying) && styles.pressed]}>
          {paying ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.payBtnText} maxFontSizeMultiplier={1.3}>
              Pay ₹{total}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

/* ─── Deactivate agent? ─── */

type DeactivateProps = {
  target: AgentUser | null;
  quote: RefundQuote | null;
  error: string;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export function DeactivateDialog({ target, quote, error, busy, onClose, onConfirm }: DeactivateProps) {
  const rows: [string, string][] = quote
    ? [
        ['Plan', quote.planDuration || '—'],
        ['Paid for this agent', fmtCoins(quote.price)],
        [
          'Paid via',
          (PRICE_SOURCE_LABEL[quote.priceSource || ''] || '—') + (quote.paidAt ? ` · ${formatDay(quote.paidAt)}` : ''),
        ],
        ['Cost per day', fmtCoins(quote.perDay)],
        ['Days used', `${quote.usedDays} of ${quote.planDays}`],
        ['Days left', `${quote.remainingDays}`],
      ]
    : [];
  const disabled = !quote || busy;

  return (
    <Modal visible={!!target} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessible={false}>
        <Pressable style={[styles.dialog, { maxWidth: 440 }]} onPress={() => {}} accessible={false}>
          <ScrollView contentContainerStyle={styles.dialogBody}>
            <Text style={[styles.dialogTitle, { marginBottom: 10 }]} accessibilityRole="header">
              Deactivate agent?
            </Text>
            <Text style={styles.dialogText} maxFontSizeMultiplier={1.4}>
              <Text style={styles.bold}>{target?.orgEmail}</Text> will lose access to the{' '}
              <Text style={styles.bold}>{target?.designation}</Text> agent right away. You can bring it back later by
              renewing it.
            </Text>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : !quote ? (
              <ActivityIndicator color={C.primary} style={{ paddingVertical: 16 }} />
            ) : (
              <View style={styles.quoteBox}>
                {rows.map(([k, v]) => (
                  <View key={k} style={styles.quoteRow}>
                    <Text style={styles.quoteKey} maxFontSizeMultiplier={1.3}>
                      {k}
                    </Text>
                    <Text style={styles.quoteVal} maxFontSizeMultiplier={1.3}>
                      {v}
                    </Text>
                  </View>
                ))}
                <View style={styles.divider} />
                <View style={styles.between}>
                  <Text style={[styles.quoteVal, { textAlign: 'left' }]}>Refund to wallet</Text>
                  <Text style={styles.refund} maxFontSizeMultiplier={1.2}>
                    {fmtCoins(quote.amount)}
                  </Text>
                </View>
                <Text style={styles.note} maxFontSizeMultiplier={1.3}>
                  {fmtCoins(quote.price)} ÷ {quote.planDays} days × {quote.remainingDays} days left
                </Text>
                {quote.priceSource === 'estimate' ? (
                  <Text style={[styles.note, { color: C.orange }]} maxFontSizeMultiplier={1.3}>
                    No purchase record was found for this agent, so the price is estimated from the role&apos;s
                    capabilities at today&apos;s prices.
                  </Text>
                ) : null}
                {quote.priceSource === 'unknown' ? (
                  <Text style={[styles.note, { color: C.red }]} maxFontSizeMultiplier={1.3}>
                    No purchase record was found for this agent, so there is nothing to refund.
                  </Text>
                ) : null}
              </View>
            )}
          </ScrollView>
          <View style={styles.dialogActions}>
            <Pressable onPress={onClose} disabled={busy} accessibilityRole="button" style={styles.textBtn}>
              <Text style={styles.textBtnText}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityState={{ disabled, busy }}
              style={({ pressed }) => [styles.dangerBtn, disabled && styles.disabled, pressed && styles.pressed]}>
              {busy ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <SymbolView name={SUB_ICONS.power} size={16} tintColor={disabled ? 'rgba(0,0,0,0.26)' : '#fff'} />
              )}
              <Text
                style={[styles.containedBtnText, { fontSize: 13 }, disabled && { color: 'rgba(0,0,0,0.26)' }]}
                maxFontSizeMultiplier={1.3}>
                {quote && quote.amount > 0 ? `Deactivate & refund ${fmtCoins(quote.amount)}` : 'Deactivate'}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/* ─── Select Subscription Plan ─── */

export function PlanDialog({
  visible,
  onPick,
  onClose,
}: {
  visible: boolean;
  onPick: (plan: Plan) => void;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessible={false}>
        <Pressable style={styles.dialog} onPress={() => {}} accessible={false}>
          <ScrollView>
            <View style={styles.planHead}>
              <Text style={[styles.dialogTitle, styles.center]} accessibilityRole="header">
                Select Subscription Plan
              </Text>
              <Text style={[styles.subtitle, styles.center]}>Choose a plan duration to renew this agent</Text>
            </View>
            <View style={styles.planGrid}>
              {PLANS.map((plan) => (
                <Pressable
                  key={plan.duration}
                  onPress={() => onPick(plan)}
                  accessibilityRole="button"
                  accessibilityLabel={`${plan.duration}, ₹${plan.price}`}
                  style={({ pressed }) => [styles.planCard, pressed && styles.planCardPressed]}>
                  {plan.isTest ? (
                    <View style={styles.testBadge}>
                      <Text style={styles.testBadgeText}>TEST PLAN</Text>
                    </View>
                  ) : null}
                  <Text style={styles.planDuration} maxFontSizeMultiplier={1.3}>
                    {plan.isTest ? `${TEST_PLAN_DURATION_DAYS} days` : plan.duration.toUpperCase()}
                  </Text>
                  <Text style={styles.planPrice} maxFontSizeMultiplier={1.2}>
                    ₹{plan.price}
                  </Text>
                  <Text style={styles.planNote} maxFontSizeMultiplier={1.3}>
                    {plan.isTest ? `Expires in ${TEST_PLAN_DURATION_DAYS} days` : `Billed per ${plan.duration}`}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              style={({ pressed }) => [styles.planCancel, pressed && { backgroundColor: C.surface }]}>
              <Text style={styles.textBtnText}>Cancel</Text>
            </Pressable>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
