import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Modal, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';

import { Pressable } from '@/components/Pressable';

/** Toolbar building blocks of the rich-text editor (RichTextEditor.tsx). */

type IconName = SymbolViewProps['name'];
export const icon = (ios: string, android: string) => ({ ios, android, web: android }) as IconName;

export const INK = '#334155';
export const ACTIVE_BG = '#e3edfb';
export const ACTIVE_INK = '#1976d2';

export type MenuItem = {
  key: string;
  label: string;
  icon?: IconName;
  swatch?: string;
  shortcut?: string;
  active?: boolean;
  divider?: boolean;
  onPress: () => void;
};

export function Group({ children, first }: { children: ReactNode; first?: boolean }) {
  return (
    <View style={styles.group}>
      {first ? null : <View style={styles.divider} />}
      {children}
    </View>
  );
}

export function ToolButton({
  icon: name,
  label,
  onPress,
  active,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  active?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!active }}
      style={({ pressed }) => [styles.toolButton, (active || pressed) && styles.toolButtonActive]}>
      <SymbolView name={name} size={20} tintColor={active ? ACTIVE_INK : INK} />
    </Pressable>
  );
}

/** A toolbar button that opens a small menu just under itself. */
export function MenuTrigger({
  label,
  items,
  renderTrigger,
  align = 'left',
}: {
  label: string;
  items: MenuItem[];
  renderTrigger: (open: boolean) => ReactNode;
  align?: 'left' | 'right';
}) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const { width: screenW, height: screenH } = useWindowDimensions();
  const [anchor, setAnchor] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const open = !!anchor;
  const menuW = Math.min(300, screenW - 24);

  const left = anchor
    ? Math.max(12, Math.min(align === 'right' ? anchor.x + anchor.w - menuW : anchor.x, screenW - menuW - 12))
    : 0;
  const below = anchor ? anchor.y + anchor.h + 4 : 0;
  const placeAbove = anchor ? below + 52 * items.length + 16 > screenH : false;

  return (
    <>
      <View ref={ref} collapsable={false}>
        <Pressable
          onPress={() => ref.current?.measureInWindow((x, y, w, h) => setAnchor({ x, y, w, h }))}
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityState={{ expanded: open }}
          style={({ pressed }) => [styles.menuTrigger, pressed && styles.toolButtonActive]}>
          {renderTrigger(open)}
        </Pressable>
      </View>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setAnchor(null)} statusBarTranslucent>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setAnchor(null)} accessibilityLabel="Close menu" />
        <View
          style={[
            styles.menu,
            { width: menuW, left },
            placeAbove && anchor ? { bottom: screenH - anchor.y + 4 } : { top: below },
          ]}
          accessibilityViewIsModal>
          {items.map((item) => (
            <View key={item.key}>
              {item.divider ? <View style={styles.menuDivider} /> : null}
              <Pressable
                onPress={() => {
                  setAnchor(null);
                  item.onPress();
                }}
                accessibilityRole="menuitem"
                accessibilityState={{ selected: !!item.active }}
                style={({ pressed }) => [styles.menuItem, (item.active || pressed) && styles.menuItemActive]}>
                {item.swatch ? (
                  <View
                    style={[
                      styles.swatch,
                      { backgroundColor: item.swatch },
                      item.swatch === 'transparent' && styles.swatchNone,
                    ]}
                  />
                ) : item.icon ? (
                  <SymbolView name={item.icon} size={20} tintColor={INK} />
                ) : null}
                <Text style={styles.menuLabel} numberOfLines={1} maxFontSizeMultiplier={1.3}>
                  {item.label}
                </Text>
                {item.shortcut ? (
                  <Text style={styles.menuShortcut} maxFontSizeMultiplier={1.2}>
                    {item.shortcut}
                  </Text>
                ) : null}
              </Pressable>
            </View>
          ))}
        </View>
      </Modal>
    </>
  );
}

export function LinkDialog({ open, onClose, onInsert }: { open: boolean; onClose: () => void; onInsert: (url: string) => void }) {
  const [url, setUrl] = useState('');
  const trimmed = url.trim();
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} onDismiss={() => setUrl('')} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close">
        <Pressable style={styles.dialog} onPress={() => {}} accessibilityViewIsModal>
          <Text style={styles.dialogTitle} maxFontSizeMultiplier={1.3}>
            Insert link
          </Text>
          <TextInput
            value={url}
            onChangeText={setUrl}
            placeholder="https://example.com"
            placeholderTextColor="#94a3b8"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            autoFocus
            returnKeyType="done"
            onSubmitEditing={() => trimmed && onInsert(trimmed)}
            style={styles.dialogInput}
            maxFontSizeMultiplier={1.4}
            accessibilityLabel="Link address"
          />
          <View style={styles.dialogButtons}>
            <Pressable onPress={onClose} accessibilityRole="button" style={styles.dialogButton}>
              <Text style={styles.dialogCancel} maxFontSizeMultiplier={1.3}>
                Cancel
              </Text>
            </Pressable>
            <Pressable
              onPress={() => trimmed && onInsert(trimmed)}
              disabled={!trimmed}
              accessibilityRole="button"
              style={[styles.dialogButton, styles.dialogPrimary, !trimmed && { opacity: 0.5 }]}>
              <Text style={styles.dialogPrimaryText} maxFontSizeMultiplier={1.3}>
                Insert
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: 'row', alignItems: 'center' },
  divider: { width: 1, height: 24, backgroundColor: '#dbe1ea', marginHorizontal: 6 },
  toolButton: { width: 36, height: 38, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  toolButtonActive: { backgroundColor: ACTIVE_BG },
  menuTrigger: { minHeight: 38, minWidth: 38, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  menu: {
    position: 'absolute',
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#fff',
    boxShadow: '0px 8px 24px rgba(15,23,42,0.18)',
  },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 48, paddingHorizontal: 18 },
  menuItemActive: { backgroundColor: '#f1f5f9' },
  menuLabel: { flex: 1, fontSize: 16, color: '#0f172a' },
  menuShortcut: { fontSize: 13, color: '#94a3b8' },
  menuDivider: { height: 1, backgroundColor: '#e2e8f0', marginVertical: 6 },
  swatch: { width: 20, height: 20, borderRadius: 4, borderWidth: 1, borderColor: 'rgba(0,0,0,0.12)' },
  swatchNone: { borderStyle: 'dashed', borderColor: '#94a3b8' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  dialog: { width: '100%', maxWidth: 420, backgroundColor: '#fff', borderRadius: 12, padding: 20 },
  dialogTitle: { fontSize: 17, fontWeight: '700', color: '#16223f', marginBottom: 14 },
  dialogInput: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 14,
    fontSize: 16,
    color: 'rgba(0,0,0,0.87)',
  },
  dialogButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 18 },
  dialogButton: { minHeight: 40, paddingHorizontal: 18, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  dialogCancel: { fontSize: 14, fontWeight: '700', color: '#1976d2' },
  dialogPrimary: { backgroundColor: '#1976d2' },
  dialogPrimaryText: { fontSize: 14, fontWeight: '700', color: '#fff' },
});
