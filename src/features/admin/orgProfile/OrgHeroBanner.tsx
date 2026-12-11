import { LinearGradient } from 'expo-linear-gradient';
import { SymbolView } from 'expo-symbols';
import { Image, StyleSheet, Text, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { C, type PickedFile } from '@/features/admin/orgProfile/orgProfileShared';
import { styles } from '@/features/admin/orgProfile/orgProfileStyles';

/** Gradient banner at the top of Organization Profile: logo (tap the camera to change), name and info pills. */
export function OrgHeroBanner({
  orgName,
  logoUrl,
  logoFailed,
  onLogoError,
  logoFile,
  onPickLogo,
  onRemoveLogo,
  dbLabel,
  region,
  compact,
}: {
  orgName: string;
  logoUrl: string;
  logoFailed: boolean;
  onLogoError: () => void;
  logoFile: PickedFile | null;
  onPickLogo: () => void;
  onRemoveLogo: () => void;
  dbLabel: string;
  region: string;
  compact: boolean;
}) {
  return (
    <LinearGradient
      colors={[C.navy, C.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.hero, { padding: compact ? 24 : 32 }]}>
      <View style={[styles.heroCircle, styles.heroCircleTop]} />
      <View style={[styles.heroCircle, styles.heroCircleBottom]} />

      {/* Logo avatar with camera badge */}
      <View style={styles.avatarWrap}>
        <View style={styles.avatar}>
          {logoUrl && !logoFailed ? (
            <Image source={{ uri: logoUrl }} style={StyleSheet.absoluteFill} onError={onLogoError} />
          ) : logoUrl && logoFailed ? (
            <SymbolView name={{ ios: 'person.fill', android: 'person', web: 'person' }} size={48} tintColor="#fff" />
          ) : (
            <Text style={styles.avatarLetter} maxFontSizeMultiplier={1.2}>
              {orgName?.[0]?.toUpperCase() || 'O'}
            </Text>
          )}
        </View>
        <Pressable
          onPress={onPickLogo}
          accessibilityRole="button"
          accessibilityLabel="Upload logo"
          hitSlop={6}
          style={({ pressed }) => [styles.cameraBadge, pressed && styles.cameraBadgePressed]}>
          <SymbolView name={{ ios: 'camera.fill', android: 'photo_camera', web: 'photo_camera' }} size={14} tintColor="#fff" />
        </Pressable>
      </View>

      {/* Org name + subtitle */}
      <View style={styles.heroText}>
        <Text style={styles.heroTitle} maxFontSizeMultiplier={1.3}>
          {orgName || 'Your Organization'}
        </Text>
        <Text style={styles.heroSubtitle} maxFontSizeMultiplier={1.4}>
          Organization Profile Settings
        </Text>
        {logoFile ? (
          <View style={styles.logoChip}>
            <Text style={styles.logoChipText} numberOfLines={1} maxFontSizeMultiplier={1.3}>
              {logoFile.name}
            </Text>
            <Pressable onPress={onRemoveLogo} accessibilityRole="button" accessibilityLabel="Remove selected logo" hitSlop={10}>
              <SymbolView name={{ ios: 'xmark.circle.fill', android: 'cancel', web: 'cancel' }} size={16} tintColor="rgba(255,255,255,0.6)" />
            </Pressable>
          </View>
        ) : null}
      </View>

      {/* Info pills (hidden on phones, as on the web) */}
      {!compact ? (
        <View style={styles.pills}>
          <Text style={styles.pill} maxFontSizeMultiplier={1.3}>
            DB: {dbLabel}
          </Text>
          {region ? (
            <Text style={styles.pill} maxFontSizeMultiplier={1.3}>
              Region: {region}
            </Text>
          ) : null}
        </View>
      ) : null}
    </LinearGradient>
  );
}
