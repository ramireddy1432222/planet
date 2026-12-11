import { Redirect, useLocalSearchParams, type Href } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import AdminModulePlaceholder from '@/features/admin/AdminModulePlaceholder';
import { BP_MUTED, BP_PAGE_BG, activeLabelFor } from '@/features/admin/adminModules';

/** Old web links that now point somewhere else (same redirects as the web). */
const REDIRECTS: Record<string, string> = {
  'agent-assignment': '/admin-dashboard/subscription',
  'agent-configuration': '/admin-dashboard/subscription',
  renewal: '/admin-dashboard/subscription',
  'document-standards': '/admin-dashboard/document-space',
  'transaction-registers': '/admin-dashboard/transcation-registers',
};

/**
 * Every admin module without its own mobile screen yet (Routines, Processes,
 * KPI Templates, Roles, Billing …). Organization Profile and Departments have
 * their own route files, which take priority over this one.
 */
export default function AdminModuleRoute() {
  const { module } = useLocalSearchParams<{ module: string }>();
  const key = String(module ?? '');

  if (REDIRECTS[key]) return <Redirect href={REDIRECTS[key] as Href} />;

  const label = activeLabelFor(key);
  if (!label) {
    return (
      <View style={styles.page}>
        <Text style={styles.text} maxFontSizeMultiplier={1.4}>
          Select a module from the home screen.
        </Text>
      </View>
    );
  }
  return <AdminModulePlaceholder title={label} />;
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 32,
    paddingHorizontal: 24,
    backgroundColor: BP_PAGE_BG,
  },
  text: {
    color: BP_MUTED,
    fontSize: 18,
    textAlign: 'center',
  },
});
