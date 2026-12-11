import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { ICONS, type IconName } from '@/features/admin/departments/departmentShared';
import { styles } from '@/features/admin/roles/roleFormStyles';

/** Small building blocks of the role form (RoleForm.tsx). */

export function FieldLabel({ text }: { text: string }) {
  return (
    <Text style={styles.label} maxFontSizeMultiplier={1.3}>
      {text.toUpperCase()}
    </Text>
  );
}

export function SelectBox({
  value,
  placeholder,
  onPress,
  onClear,
  label,
}: {
  value: string;
  placeholder: string;
  onPress: () => void;
  onClear?: () => void;
  label: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}${value ? `: ${value}` : ''}`}
      style={[styles.input, styles.select]}>
      <Text numberOfLines={1} style={[styles.selectText, !value && styles.placeholder]} maxFontSizeMultiplier={1.4}>
        {value || placeholder}
      </Text>
      {onClear ? (
        <Pressable hitSlop={8} onPress={onClear} accessibilityRole="button" accessibilityLabel={`Clear ${label}`}>
          <SymbolView name={ICONS.close} size={17} tintColor="rgba(0,0,0,0.45)" />
        </Pressable>
      ) : null}
      <SymbolView name={ICONS.expand} size={22} tintColor="rgba(0,0,0,0.54)" />
    </Pressable>
  );
}

export function SearchBox({ text, onPress }: { text: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={text} style={styles.searchBox}>
      <SymbolView name={ICONS.search} size={17} tintColor="#94a3b8" />
      <Text style={styles.searchBoxText} numberOfLines={1} maxFontSizeMultiplier={1.4}>
        {text}
      </Text>
      <SymbolView name={ICONS.expand} size={22} tintColor="rgba(0,0,0,0.54)" />
    </Pressable>
  );
}

export function LinkButton({ text, color, onPress }: { text: string; color: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      style={({ pressed }) => [styles.link, pressed && { opacity: 0.6 }]}>
      <SymbolView name={ICONS.add} size={14} tintColor={color} />
      <Text style={[styles.linkText, { color }]} maxFontSizeMultiplier={1.3}>
        {text}
      </Text>
    </Pressable>
  );
}

export function RemovableChip({
  label,
  color,
  background,
  onRemove,
  children,
}: {
  label: string;
  color: string;
  background?: string;
  onRemove: () => void;
  children?: ReactNode;
}) {
  return (
    <View style={[styles.chip, { backgroundColor: background ?? `${color}18` }]}>
      <Text style={[styles.chipText, { color }]} numberOfLines={1} maxFontSizeMultiplier={1.2}>
        {label}
      </Text>
      {children}
      <Pressable hitSlop={8} onPress={onRemove} accessibilityRole="button" accessibilityLabel={`Remove ${label}`}>
        <SymbolView name={{ ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' }} size={16} tintColor={`${color}AA`} />
      </Pressable>
    </View>
  );
}

export function OutlineButton({ label, color, onPress, disabled }: { label: string; color: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.outlineButton,
        { borderColor: `${color}80` },
        pressed && { backgroundColor: `${color}0F` },
        disabled && { opacity: 0.5 },
      ]}>
      <Text style={[styles.outlineText, { color }]} maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
    </Pressable>
  );
}

export function PrimaryButton({ label, onPress, loading, icon }: { label: string; onPress: () => void; loading?: boolean; icon?: IconName }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      accessibilityRole="button"
      accessibilityState={{ busy: !!loading }}
      style={({ pressed }) => [styles.primaryButton, (pressed || loading) && { opacity: 0.85 }]}>
      {loading ? (
        <ActivityIndicator size="small" color="#fff" />
      ) : (
        <>
          {icon ? <SymbolView name={icon} size={18} tintColor="#fff" /> : null}
          <Text style={styles.primaryText} maxFontSizeMultiplier={1.3}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}
