import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Text, TextInput, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import {
  C,
  STATUS_CONFIG,
  SUB_ICONS,
  formatDate,
  getExpiryStatus,
  type AgentUser,
  styles,
  type Plan,
} from '@/features/admin/subscription/subscriptionShared';
import { fmtCoins } from '@/utils/coins';

type IconName = SymbolViewProps['name'];

/* ─── small pieces ─── */

function StatusPill({ label, color }: { label: string; color: string }) {
  return (
    <View style={[styles.pill, { backgroundColor: `${color}15`, borderColor: `${color}40` }]}>
      <View style={[styles.pillDot, { backgroundColor: color }]} />
      <Text style={[styles.pillText, { color }]} maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
    </View>
  );
}

export function OutlineButton({
  label,
  color,
  icon,
  onPress,
}: {
  label: string;
  color: string;
  icon?: IconName;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      hitSlop={4}
      style={({ pressed }) => [
        styles.outlineBtn,
        { borderColor: `${color}80` },
        pressed && { backgroundColor: `${color}0D` },
      ]}>
      {icon ? <SymbolView name={icon} size={15} tintColor={color} /> : null}
      <Text style={[styles.outlineBtnText, { color }]} maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
    </Pressable>
  );
}

function Checkbox({
  checked,
  some,
  onPress,
  label,
}: {
  checked: boolean;
  some?: boolean;
  onPress: () => void;
  label: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: some && !checked ? 'mixed' : checked }}
      accessibilityLabel={label}>
      <SymbolView
        name={checked ? SUB_ICONS.boxOn : some ? SUB_ICONS.boxSome : SUB_ICONS.boxOff}
        size={22}
        tintColor={checked || some ? C.primary : 'rgba(0,0,0,0.54)'}
      />
    </Pressable>
  );
}

/* ─── stat cards ─── */

export function StatCards({ total, expired }: { total: number; expired: number }) {
  const cards = [
    { label: 'Total Agents', count: total, icon: SUB_ICONS.people, color: C.primary },
    { label: 'Active', count: total - expired, icon: SUB_ICONS.checkCircle, color: C.green },
    { label: 'Expired / Deactivated', count: expired, icon: SUB_ICONS.warning, color: C.red },
  ];
  return (
    <View style={styles.stats}>
      {cards.map(({ label, count, icon, color }) => (
        <View
          key={label}
          style={[styles.stat, { borderLeftColor: color }]}
          accessible
          accessibilityLabel={`${label}: ${count}`}>
          <SymbolView name={icon} size={20} tintColor={color} />
          <View>
            <Text style={[styles.statCount, { color }]} maxFontSizeMultiplier={1.2}>
              {count}
            </Text>
            <Text style={styles.statLabel} maxFontSizeMultiplier={1.3}>
              {label}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

/* ─── All Assigned Agents ─── */

type AllProps = {
  total: number;
  rows: AgentUser[];
  search: string;
  onSearch: (q: string) => void;
  agentLabel: string;
  statusLabel: string;
  onPickAgent: () => void;
  onPickStatus: () => void;
  filtersActive: boolean;
  onClear: () => void;
  onDeactivate: (user: AgentUser) => void;
};

export function AllAgentsCard(p: AllProps) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHead}>
        <Text style={styles.cardTitle} maxFontSizeMultiplier={1.3}>
          All Assigned Agents
        </Text>
        <Text style={styles.cardSub} maxFontSizeMultiplier={1.3}>
          Overview of all agent assignments with expiry status
        </Text>
        <View style={styles.filters}>
          <View style={styles.search}>
            <SymbolView name={SUB_ICONS.search} size={18} tintColor={C.muted} />
            <TextInput
              value={p.search}
              onChangeText={p.onSearch}
              placeholder="Search by email, agent or date…"
              placeholderTextColor={C.muted}
              style={styles.searchInput}
              accessibilityLabel="Search agents"
              returnKeyType="search"
              maxFontSizeMultiplier={1.3}
            />
            {p.search ? (
              <Pressable
                onPress={() => p.onSearch('')}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Clear search">
                <SymbolView name={SUB_ICONS.close} size={16} tintColor="rgba(0,0,0,0.54)" />
              </Pressable>
            ) : null}
          </View>
          <SelectBox label="Agent" value={p.agentLabel} onPress={p.onPickAgent} />
          <SelectBox label="Status" value={p.statusLabel} onPress={p.onPickStatus} />
          {p.filtersActive ? (
            <Pressable onPress={p.onClear} accessibilityRole="button">
              <Text style={styles.clear}>Clear</Text>
            </Pressable>
          ) : null}
          <Text style={styles.showing} maxFontSizeMultiplier={1.3}>
            Showing {p.rows.length} of {p.total}
          </Text>
        </View>
      </View>

      {p.rows.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText} maxFontSizeMultiplier={1.4}>
            {p.total === 0 ? 'No agents found.' : 'No agents match your search or filters.'}
          </Text>
          {p.filtersActive && p.total > 0 ? (
            <Pressable onPress={p.onClear} accessibilityRole="button">
              <Text style={[styles.clear, { color: C.primary }]}>Clear</Text>
            </Pressable>
          ) : null}
        </View>
      ) : (
        p.rows.map((user) => {
          const status = getExpiryStatus(user.expiresAt, user.deactivatedAt);
          const { label, color } = STATUS_CONFIG[status];
          const canDeactivate = status === 'active' || status === 'soon';
          return (
            <View key={user.id} style={styles.row}>
              <View style={styles.rowTop}>
                <Text style={styles.rowEmail} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                  {user.orgEmail}
                </Text>
                <StatusPill label={label} color={color} />
              </View>
              <View style={styles.rowMeta}>
                <Text style={styles.rowAgent} maxFontSizeMultiplier={1.3}>
                  {user.designation}
                </Text>
                <Text style={styles.rowDate} maxFontSizeMultiplier={1.3}>
                  Expires: {user.expiresAt ? formatDate(user.expiresAt) : 'N/A'}
                </Text>
              </View>
              <View style={styles.rowFoot}>
                {canDeactivate ? (
                  <OutlineButton
                    label="Deactivate"
                    color="#d32f2f"
                    icon={SUB_ICONS.power}
                    onPress={() => p.onDeactivate(user)}
                  />
                ) : status === 'deactivated' && (user.refundedAmount ?? 0) > 0 ? (
                  <Text style={styles.muted}>{fmtCoins(user.refundedAmount ?? 0)} refunded</Text>
                ) : null}
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

function SelectBox({ label, value, onPress }: { label: string; value: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      style={({ pressed }) => [styles.select, pressed && styles.pressed]}>
      <View style={styles.flex}>
        <Text style={styles.selectLabel} maxFontSizeMultiplier={1.2}>
          {label}
        </Text>
        <Text style={styles.selectValue} numberOfLines={1} maxFontSizeMultiplier={1.3}>
          {value}
        </Text>
      </View>
      <SymbolView name={SUB_ICONS.expand} size={18} tintColor="rgba(0,0,0,0.54)" />
    </Pressable>
  );
}

/* ─── Expired & Deactivated Agents ─── */

type ExpiredProps = {
  users: AgentUser[];
  selectedIds: string[];
  plans: Record<string, Plan>;
  onToggle: (id: string) => void;
  onToggleAll: () => void;
  onPlanForSelected: () => void;
  onSelectPlan: (user: AgentUser) => void;
  onRemovePlan: (id: string) => void;
};

export function ExpiredAgentsCard(p: ExpiredProps) {
  const n = p.selectedIds.length;
  return (
    <View style={[styles.card, styles.expiredCard]}>
      <View style={styles.expiredHead}>
        <View style={styles.expiredTitleRow}>
          <SymbolView name={SUB_ICONS.warning} size={17} tintColor={C.red} />
          <View style={styles.flex}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
              <Text style={styles.expiredTitle} maxFontSizeMultiplier={1.3}>
                Expired &amp; Deactivated Agents
              </Text>
              {p.users.length ? (
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{p.users.length}</Text>
                </View>
              ) : null}
            </View>
            <Text style={styles.cardSub} maxFontSizeMultiplier={1.3}>
              Select agents and assign a renewal plan — renewing reactivates a deactivated agent
            </Text>
          </View>
        </View>
        {n > 0 ? (
          <Pressable
            onPress={p.onPlanForSelected}
            accessibilityRole="button"
            style={({ pressed }) => [styles.containedBtn, { alignSelf: 'flex-start' }, pressed && styles.pressed]}>
            <Text style={styles.containedBtnText} maxFontSizeMultiplier={1.3}>
              Set Plan for {n} selected
            </Text>
          </Pressable>
        ) : null}
      </View>

      {p.users.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText} maxFontSizeMultiplier={1.4}>
            No expired agents — all subscriptions are current.
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.selectAll}>
            <Checkbox
              checked={n === p.users.length}
              some={n > 0}
              onPress={p.onToggleAll}
              label="Select all expired agents"
            />
            <Text style={styles.selectAllText} maxFontSizeMultiplier={1.2}>
              SELECT ALL
            </Text>
          </View>
          {p.users.map((user) => {
            const plan = p.plans[user.id];
            const checked = p.selectedIds.includes(user.id);
            return (
              <View key={user.id} style={[styles.row, checked && styles.rowSelected]}>
                <View style={styles.rowTop}>
                  <Checkbox checked={checked} onPress={() => p.onToggle(user.id)} label={`Select ${user.orgEmail}`} />
                  <Text style={styles.rowEmail} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                    {user.orgEmail}
                  </Text>
                </View>
                <View style={styles.rowMeta}>
                  <Text style={styles.rowAgent} maxFontSizeMultiplier={1.3}>
                    {user.designation}
                  </Text>
                  <Text
                    style={[styles.rowDate, { color: user.deactivatedAt ? C.muted : C.red }]}
                    maxFontSizeMultiplier={1.3}>
                    Expired: {user.expiresAt ? formatDate(user.expiresAt) : 'N/A'}
                    {user.deactivatedAt ? ' · Deactivated' : ''}
                  </Text>
                </View>
                <View style={styles.rowFoot}>
                  {plan ? (
                    <>
                      <View style={styles.planChip}>
                        <Text style={styles.planChipText}>
                          {plan.duration} · ₹{plan.price}
                        </Text>
                      </View>
                      <Pressable onPress={() => p.onRemovePlan(user.id)} accessibilityRole="button" hitSlop={6}>
                        <Text style={[styles.clear, { color: '#d32f2f' }]}>Remove</Text>
                      </Pressable>
                    </>
                  ) : (
                    <OutlineButton label="Select Plan" color={C.primary} onPress={() => p.onSelectPlan(user)} />
                  )}
                </View>
              </View>
            );
          })}
        </>
      )}
    </View>
  );
}
