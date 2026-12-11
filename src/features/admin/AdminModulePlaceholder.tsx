import { StyleSheet, Text, View } from 'react-native';

import { BP_HEADING, BP_MUTED, BP_PAGE_BG } from '@/features/admin/adminModules';

/** Shown for an admin section whose mobile screen has not been built yet. */
export default function AdminModulePlaceholder({ title }: { title: string }) {
  return (
    <View style={styles.page}>
      <Text style={styles.title} maxFontSizeMultiplier={1.3}>
        {title}
      </Text>
      <Text style={styles.body} maxFontSizeMultiplier={1.4}>
        This section is not available in the mobile app yet.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: BP_PAGE_BG,
  },
  title: {
    color: BP_HEADING,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  body: {
    color: BP_MUTED,
    fontSize: 14,
    textAlign: 'center',
  },
});
