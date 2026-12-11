import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Switch, Text, View } from 'react-native';

import { SectionCard } from '@/features/admin/orgProfile/SectionCard';
import { C } from '@/features/admin/orgProfile/orgProfileShared';
import type { ToastSeverity } from '@/components/Toast';
import api, { ApiError, isApiConfigured } from '@/services/api';

type OrgCapability = {
  key: string;
  name: string;
  enabled: boolean;
  features: unknown[];
};

type CapabilitiesResponse = {
  data?: OrgCapability[];
  canEdit?: boolean;
};

/**
 * Shown only while the server address (EXPO_PUBLIC_API_URL) is not set, so the
 * card can be seen without a backend. Same names as the web list. Once the
 * server is set, the real list from /admin/org-capabilities replaces it.
 */
const OFFLINE_CAPABILITIES: OrgCapability[] = [
  { key: 'activity_management', name: 'Activity Management', enabled: true, features: [true] },
  { key: 'document_management', name: 'Document Management', enabled: true, features: [true] },
  { key: 'email_management', name: 'Email Management', enabled: true, features: [true] },
  { key: 'kpi_management', name: 'KPI Management', enabled: true, features: [true] },
  { key: 'routine_management', name: 'Routine Management', enabled: true, features: [true] },
  { key: 'team_vibes_management', name: 'Team Vibes Management', enabled: true, features: [] },
];

/**
 * Organisation-wide capability switches. Off here stops a capability's features
 * for everyone in the organisation, whatever their role. Each switch saves on
 * its own, right away.
 */
export function OrgCapabilitiesCard({
  onMessage,
  compact,
}: {
  onMessage: (message: string, severity: ToastSeverity) => void;
  compact?: boolean;
}) {
  const [capabilities, setCapabilities] = useState<OrgCapability[]>(isApiConfigured ? [] : OFFLINE_CAPABILITIES);
  const [canEdit, setCanEdit] = useState(true);
  const [isLoading, setIsLoading] = useState(isApiConfigured);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!isApiConfigured) return;
    setIsLoading(true);
    try {
      const res = await api.get<CapabilitiesResponse>('/admin/org-capabilities');
      setCapabilities(res.data?.data ?? []);
      setCanEdit(res.data?.canEdit !== false);
    } catch {
      setCapabilities([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = async (key: string, enabled: boolean) => {
    if (!isApiConfigured) {
      // No server yet: change it on screen only and say so.
      setCapabilities((old) => old.map((c) => (c.key === key ? { ...c, enabled } : c)));
      onMessage('Not saved: the server address is not set yet', 'warning');
      return;
    }
    setSaving(true);
    try {
      const res = await api.put<{ message?: string }>(`/admin/org-capabilities/${encodeURIComponent(key)}`, { enabled });
      setCapabilities((old) => old.map((c) => (c.key === key ? { ...c, enabled } : c)));
      onMessage(res.data?.message || 'Saved', enabled ? 'success' : 'warning');
    } catch (err) {
      onMessage((err instanceof ApiError && err.data.message) || 'Could not save', 'error');
    } finally {
      setSaving(false);
    }
  };

  const offCount = capabilities.filter((c) => !c.enabled).length;

  return (
    <SectionCard
      icon={{ ios: 'puzzlepiece.extension.fill', android: 'extension', web: 'extension' }}
      title="Capabilities"
      subtitle="Turn a capability off to stop it for everyone in the organization, whatever their role. Changes apply right away."
      accentColor={C.green}
      compact={compact}>
      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="small" color={C.primary} />
        </View>
      ) : capabilities.length === 0 ? (
        <Text style={styles.empty} maxFontSizeMultiplier={1.4}>
          No capabilities yet. Add them on the Capabilities page.
        </Text>
      ) : (
        <>
          {offCount > 0 ? (
            <View style={styles.offChip}>
              <SymbolView name={{ ios: 'nosign', android: 'block', web: 'block' }} size={15} tintColor={C.red} />
              <Text style={styles.offChipText} maxFontSizeMultiplier={1.3}>
                {offCount} turned off for everyone
              </Text>
            </View>
          ) : null}
          <View style={styles.list}>
            {capabilities.map((cap, index) => (
              <View key={cap.key} style={[styles.row, index < capabilities.length - 1 && styles.rowDivider]}>
                <View style={styles.rowText}>
                  <Text
                    style={[styles.capName, !cap.enabled && styles.capNameOff]}
                    maxFontSizeMultiplier={1.4}>
                    {cap.name}
                  </Text>
                  {cap.features.length === 0 ? (
                    <Text style={styles.capHint} maxFontSizeMultiplier={1.4}>
                      Turning this off doesn&apos;t stop anything yet
                    </Text>
                  ) : null}
                </View>
                <Text style={[styles.state, { color: cap.enabled ? C.green : C.red }]} maxFontSizeMultiplier={1.3}>
                  {cap.enabled ? 'On' : 'Off'}
                </Text>
                <Switch
                  value={cap.enabled}
                  disabled={!canEdit || saving}
                  onValueChange={(value) => toggle(cap.key, value)}
                  trackColor={{ true: '#7fcf98', false: '#cbd5e1' }}
                  thumbColor={cap.enabled ? C.green : '#f8fafc'}
                  accessibilityLabel={`${cap.name}${canEdit ? '' : '. Only an organization admin can change this'}`}
                />
              </View>
            ))}
          </View>
        </>
      )}
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  loading: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  empty: {
    color: C.textSecondary,
    fontSize: 14,
  },
  offChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: '#fef2f2',
    marginBottom: 12,
  },
  offChipText: {
    color: C.red,
    fontSize: 12.5,
    fontWeight: '600',
  },
  list: {
    borderWidth: 1,
    borderColor: '#e5eaf2',
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
    minHeight: 60,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#eef2f7',
  },
  rowText: {
    flex: 1,
    minWidth: 0,
  },
  capName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#16223f',
  },
  capNameOff: {
    color: '#94a3b8',
    textDecorationLine: 'line-through',
  },
  capHint: {
    marginTop: 3,
    fontSize: 13.5,
    color: '#c2410c',
  },
  state: {
    fontSize: 14,
    fontWeight: '700',
    minWidth: 30,
    textAlign: 'center',
    marginRight: 8,
  },
});
