import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Text, View } from 'react-native';

import { Pressable } from '@/components/Pressable';
import type { ToastSeverity } from '@/components/Toast';
import { FileUploadZone } from '@/features/admin/orgProfile/FileUploadZone';
import { SectionCard } from '@/features/admin/orgProfile/SectionCard';
import { C, alpha, appendFile, type PickedFile } from '@/features/admin/orgProfile/orgProfileShared';
import { styles } from '@/features/admin/orgProfile/orgProfileStyles';
import api, { ApiError, isApiConfigured } from '@/services/api';

type OrgTemplates = Partial<Record<'orgPdfTemplate' | 'orgPptxTemplate' | 'orgDocxTemplate', string>>;

/** Org template types (PDF / PPTX / DOCX). */
const ORG_TEMPLATE_TYPES = [
  { type: 'pdf', field: 'orgPdfTemplate', label: 'PDF Template', mimeTypes: ['application/pdf'] },
  {
    type: 'pptx',
    field: 'orgPptxTemplate',
    label: 'PPTX Template',
    mimeTypes: [
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    ],
  },
  {
    type: 'docx',
    field: 'orgDocxTemplate',
    label: 'DOCX Template',
    mimeTypes: ['application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  },
] as const;

/** Organization Templates card: uploads, previews and removes the org's PDF / PPTX / DOCX templates (saves on its own). */
export function OrgTemplatesCard({
  onMessage,
  compact,
}: {
  onMessage: (message: string, severity: ToastSeverity) => void;
  compact: boolean;
}) {
  const [orgTemplate, setOrgTemplate] = useState<OrgTemplates | null>(null);
  const [uploadingTemplate, setUploadingTemplate] = useState<Record<string, boolean>>({});
  const [deletingTemplate, setDeletingTemplate] = useState<Record<string, boolean>>({});

  const fetchOrgTemplate = useCallback(async () => {
    if (!isApiConfigured) return;
    try {
      const res = await api.get<{ data?: OrgTemplates } & OrgTemplates>('/admin/org-templates');
      setOrgTemplate(res.data?.data ?? res.data ?? null);
    } catch {
      // Leave the templates as they are.
    }
  }, []);

  useEffect(() => {
    fetchOrgTemplate();
  }, [fetchOrgTemplate]);

  const openTemplatePreview = (url: string, templateType: string) => {
    if (!url) return;
    const target =
      templateType === 'pdf' ? url : `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(url)}`;
    WebBrowser.openBrowserAsync(target);
  };

  const handleTemplateFileChange = async (templateType: string, file: PickedFile) => {
    setUploadingTemplate((prev) => ({ ...prev, [templateType]: true }));
    try {
      const form = new FormData();
      appendFile(form, 'file', file);
      form.append('type', templateType);
      await api.post('/admin/org-templates', form);
      await fetchOrgTemplate();
      onMessage('Template uploaded', 'success');
    } catch (err) {
      onMessage((err instanceof ApiError && err.data.message) || 'Template upload failed', 'error');
    } finally {
      setUploadingTemplate((prev) => ({ ...prev, [templateType]: false }));
    }
  };

  const handleDeleteTemplate = async (templateType: string) => {
    setDeletingTemplate((prev) => ({ ...prev, [templateType]: true }));
    try {
      await api.delete('/admin/org-templates', { params: { type: templateType } });
      await fetchOrgTemplate();
      onMessage('Template deleted', 'success');
    } catch (err) {
      onMessage((err instanceof ApiError && err.data.message) || 'Delete failed', 'error');
    } finally {
      setDeletingTemplate((prev) => ({ ...prev, [templateType]: false }));
    }
  };

  return (
    <SectionCard
      icon={{ ios: 'doc.text.fill', android: 'description', web: 'description' }}
      title="Organization Templates"
      subtitle="PDF, PPTX and DOCX templates shared across the organization — uploading a new file replaces the existing one for that type"
      accentColor={C.primary}
      compact={compact}>
      <View style={styles.stack16}>
        {ORG_TEMPLATE_TYPES.map(({ type, field, label, mimeTypes }) => {
          const url = orgTemplate?.[field];
          return (
            <View key={type}>
              <FileUploadZone
                label={label}
                existingPath={url?.split('?')[0]}
                file={null}
                mimeTypes={[...mimeTypes]}
                accentColor={C.primary}
                onFileChange={(file) => handleTemplateFileChange(type, file)}
              />
              {uploadingTemplate[type] ? (
                <Text style={[styles.caption, styles.uploading]} maxFontSizeMultiplier={1.4}>
                  Uploading…
                </Text>
              ) : null}
              {url ? (
                <View style={styles.templateActions}>
                  <TextButton
                    icon={{ ios: 'eye.fill', android: 'visibility', web: 'visibility' }}
                    label="Preview"
                    onPress={() => openTemplatePreview(url, type)}
                  />
                  <TextButton
                    icon={{ ios: 'arrow.down.circle', android: 'download', web: 'download' }}
                    label="Download"
                    onPress={() => Linking.openURL(url)}
                  />
                  <TextButton
                    icon={{ ios: 'trash.fill', android: 'delete', web: 'delete' }}
                    label="Remove"
                    color={C.red}
                    loading={deletingTemplate[type]}
                    onPress={() => handleDeleteTemplate(type)}
                  />
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </SectionCard>
  );
}

/** Small text button with an icon (MUI `Button size="small"`). */
function TextButton({
  icon,
  label,
  onPress,
  color = '#1976d2',
  loading = false,
}: {
  icon: SymbolViewProps['name'];
  label: string;
  onPress: () => void;
  color?: string;
  loading?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      accessibilityRole="button"
      hitSlop={6}
      style={({ pressed }) => [styles.textButton, pressed && { backgroundColor: alpha(color.startsWith('#') ? color : '#1976d2', 0.08) }, loading && styles.disabled]}>
      {loading ? <ActivityIndicator size="small" color={color} /> : <SymbolView name={icon} size={18} tintColor={color} />}
      <Text style={[styles.textButtonLabel, { color }]} maxFontSizeMultiplier={1.3}>
        {label}
      </Text>
    </Pressable>
  );
}
