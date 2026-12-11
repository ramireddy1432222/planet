import * as DocumentPicker from 'expo-document-picker';
import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { C, alpha, type PickedFile } from '@/features/admin/orgProfile/orgProfileShared';

type FileUploadZoneProps = {
  label: string;
  existingPath?: string;
  file: PickedFile | null;
  onFileChange: (file: PickedFile) => void;
  accentColor: string;
  /** MIME types the picker offers; all files when omitted. */
  mimeTypes?: string[];
};

/** Dashed box that opens the device file picker, like the web's FileUploadZone. */
export function FileUploadZone({ label, existingPath, file, onFileChange, accentColor, mimeTypes }: FileUploadZoneProps) {
  const hasFile = Boolean(file || existingPath);
  const displayName = file ? file.name : existingPath ? existingPath.split('/').pop() : null;

  const pick = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: mimeTypes && mimeTypes.length ? mimeTypes : '*/*',
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    if (!asset) return;
    onFileChange({
      uri: asset.uri,
      name: asset.name,
      mimeType: asset.mimeType ?? 'application/octet-stream',
    });
  };

  return (
    <Pressable
      onPress={pick}
      accessibilityRole="button"
      accessibilityLabel={hasFile ? `${displayName}. Click to Replace` : `${label}. Click to Upload`}
      style={({ pressed }) => [
        styles.zone,
        {
          borderColor: hasFile || pressed ? accentColor : C.border,
          backgroundColor: pressed ? alpha(accentColor, 0.06) : hasFile ? alpha(accentColor, 0.04) : '#f8fafc',
        },
      ]}>
      <View style={[styles.iconBox, { backgroundColor: hasFile ? alpha(accentColor, 0.12) : '#e8edf3' }]}>
        <SymbolView
          name={{ ios: 'doc.fill', android: 'insert_drive_file', web: 'insert_drive_file' }}
          size={20}
          tintColor={hasFile ? accentColor : '#94a3b8'}
        />
      </View>
      <View style={styles.text}>
        <Text
          style={[styles.name, { color: hasFile ? C.textPrimary : C.textSecondary }]}
          numberOfLines={1}
          maxFontSizeMultiplier={1.4}>
          {displayName || label}
        </Text>
        <Text style={styles.hint} maxFontSizeMultiplier={1.4}>
          {hasFile ? 'Click to Replace' : 'Click to Upload'}
        </Text>
      </View>
      {hasFile ? (
        <SymbolView
          name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
          size={18}
          tintColor={accentColor}
        />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  zone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 8,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontSize: 14,
    fontWeight: '500',
  },
  hint: {
    fontSize: 12,
    color: C.textDisabled,
    marginTop: 2,
  },
});
