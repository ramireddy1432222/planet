import * as ImagePicker from 'expo-image-picker';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
  type DimensionValue,
} from 'react-native';

import { Pressable } from '@/components/Pressable';
import { OutlinedTextField } from '@/components/OutlinedTextField';
import SaveButton from '@/components/SaveButton';
import { Toast, type ToastSeverity, type ToastState } from '@/components/Toast';
import { FileUploadZone } from '@/features/admin/orgProfile/FileUploadZone';
import { OrgCapabilitiesCard } from '@/features/admin/orgProfile/OrgCapabilitiesCard';
import { OrgHeroBanner } from '@/features/admin/orgProfile/OrgHeroBanner';
import { OrgTemplatesCard } from '@/features/admin/orgProfile/OrgTemplatesCard';
import { SectionCard } from '@/features/admin/orgProfile/SectionCard';
import { SecretField } from '@/features/admin/orgProfile/SecretField';
import { C, alpha, appendFile, decodeHeader, encodeHeader, type PickedFile } from '@/features/admin/orgProfile/orgProfileShared';
import { styles } from '@/features/admin/orgProfile/orgProfileStyles';
import { useAdminSession } from '@/features/admin/useAdminSession';
import api, { ApiError, isApiConfigured } from '@/services/api';

type DbType = 'String' | 'x509';
type ConnStatus = null | 'success' | 'error';

type DbConfig = {
  mongodbUrl: string;
  dbName: string;
  certFile: PickedFile | null;
  caFile: PickedFile | null;
  certPath: string;
  caPath: string;
};

type FormData = {
  orgName: string;
  roleArn: string;
  externalId: string;
  bucket: string;
  region: string;
  openaiApiKey: string;
};

type ApiDbConfig = {
  dbURI?: string;
  dbType?: string;
  dbName?: string;
  certPath?: string;
  caPath?: string;
};

type OrgResources = {
  orgName?: string;
  orgLogoPath?: string;
  openaiApiKey?: string;
  s3Credentials?: { roleArn?: string; externalId?: string; bucket?: string; region?: string };
  dbURI?: ApiDbConfig;
};

const EMPTY_DB_CONFIG: DbConfig = { mongodbUrl: '', dbName: '', certFile: null, caFile: null, certPath: '', caPath: '' };

/** Organization Profile page of the admin panel (port of the web OrgProfile). */
export default function OrgProfileScreen() {
  const { width } = useWindowDimensions();
  const session = useAdminSession();
  const isXs = width < 600;
  const half: DimensionValue = isXs ? '100%' : '48.8%';

  const [dbType, setDbType] = useState<DbType>('String');
  const [apiDbConfig, setApiDbConfig] = useState<ApiDbConfig | null>(null);
  const [connStatus, setConnStatus] = useState<ConnStatus>(null);
  const [dbConfig, setDbConfig] = useState<DbConfig>(EMPTY_DB_CONFIG);
  const [formData, setFormData] = useState<FormData>({
    orgName: session.currentOrg?.orgName || session.currentOrg?.name || '',
    roleArn: '',
    externalId: '',
    bucket: '',
    region: '',
    openaiApiKey: '',
  });
  const [openaiFocused, setOpenaiFocused] = useState(false);

  const [logoFile, setLogoFile] = useState<PickedFile | null>(null);
  const [logoUrl, setLogoUrl] = useState('');
  const [logoFailed, setLogoFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [testingConn, setTestingConn] = useState(false);
  const [snackbar, setSnackbar] = useState<ToastState>({ open: false, message: '', severity: 'success' });

  const notify = useCallback((message: string, severity: ToastSeverity) => {
    setSnackbar({ open: true, message, severity });
  }, []);
  const closeSnackbar = useCallback(() => setSnackbar((s) => ({ ...s, open: false })), []);

  const setField = (name: keyof FormData) => (value: string) => setFormData((prev) => ({ ...prev, [name]: value }));

  // ── Fetch ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isApiConfigured) return;
    let cancelled = false;
    (async () => {
      try {
        const { data, headers } = await api.get<OrgResources>('/admin/org_resources');
        if (cancelled || !data) return;

        const roleArn = decodeHeader(headers['x-r-rolearn']) ?? data.s3Credentials?.roleArn ?? '';
        const externalId = decodeHeader(headers['x-r-externalid']) ?? data.s3Credentials?.externalId ?? '';
        const realDbUri = decodeHeader(headers['x-r-dburi']) ?? data.dbURI?.dbURI ?? '';
        const openaiApiKey = decodeHeader(headers['x-r-openaiapikey']) ?? data.openaiApiKey ?? '';

        setFormData({
          orgName: data.orgName || '',
          roleArn,
          externalId,
          bucket: data.s3Credentials?.bucket || '',
          region: data.s3Credentials?.region || '',
          openaiApiKey,
        });
        if (data.orgLogoPath) setLogoUrl(data.orgLogoPath);

        if (data.dbURI) {
          setApiDbConfig(data.dbURI);
          setDbType(data.dbURI.dbType === 'x509' ? 'x509' : 'String');
          setDbConfig({
            mongodbUrl: realDbUri,
            dbName: data.dbURI.dbName || '',
            certFile: null,
            caFile: null,
            certPath: data.dbURI.certPath || '',
            caPath: data.dbURI.caPath || '',
          });
        }
      } catch {
        // The form stays empty if the profile cannot be loaded.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleDbTypeChange = (type: DbType) => {
    if (type === dbType) return;
    setConnStatus(null);
    setDbType(type);

    if (
      apiDbConfig &&
      ((type === 'String' && apiDbConfig.dbType === 'str') || (type === 'x509' && apiDbConfig.dbType === 'x509'))
    ) {
      setDbConfig({
        mongodbUrl: apiDbConfig.dbURI || '',
        dbName: apiDbConfig.dbName || '',
        certFile: null,
        caFile: null,
        certPath: apiDbConfig.certPath || '',
        caPath: apiDbConfig.caPath || '',
      });
    } else {
      setDbConfig(EMPTY_DB_CONFIG);
    }
  };

  const buildDbForm = () => {
    const form = new FormData();
    form.append('dbType', dbType === 'String' ? 'str' : 'x509');
    form.append('dbURI', '*'.repeat(dbConfig.mongodbUrl?.length || 0));
    form.append('dbName', dbConfig.dbName);
    if (dbType === 'x509') {
      if (dbConfig.certFile) appendFile(form, 'certFile', dbConfig.certFile);
      if (dbConfig.caFile) appendFile(form, 'caFile', dbConfig.caFile);
    }
    return form;
  };

  const handleTestConnection = async () => {
    setTestingConn(true);
    setConnStatus(null);
    try {
      await api.post('/admin/test-db', buildDbForm(), {
        headers: { 'x-r-dburi': encodeHeader(dbConfig.mongodbUrl) },
      });
      setConnStatus('success');
      notify('Connection successful', 'success');
    } catch (err) {
      setConnStatus('error');
      notify((err instanceof ApiError && err.data.message) || 'Connection failed', 'error');
    } finally {
      setTestingConn(false);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const form = buildDbForm();
      form.append('orgName', formData.orgName);
      form.append('externalId', formData.externalId);
      form.append('bucket', formData.bucket);
      form.append('roleArn', formData.roleArn);
      form.append('region', formData.region);
      if (logoFile) appendFile(form, 'file', logoFile);

      await api.post('/admin/org_resources', form, {
        headers: {
          'x-r-dburi': encodeHeader(dbConfig.mongodbUrl),
          'x-r-roleArn': encodeHeader(formData.roleArn),
          'x-r-externalId': encodeHeader(formData.externalId),
          'x-r-openaiapikey': encodeHeader(formData.openaiApiKey),
        },
      });
      notify('Saved successfully', 'success');
    } catch {
      notify('Save failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const pickLogo = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });
    if (result.canceled) return;
    const asset = result.assets[0];
    if (!asset) return;
    const name = asset.fileName ?? `logo.${(asset.mimeType ?? 'image/jpeg').split('/')[1] ?? 'jpg'}`;
    setLogoFile({ uri: asset.uri, name, mimeType: asset.mimeType ?? 'image/jpeg' });
    setLogoUrl(asset.uri);
    setLogoFailed(false);
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  const testColor = connStatus === 'success' ? C.green : connStatus === 'error' ? C.red : C.teal;
  const testIcon: SymbolViewProps['name'] =
    connStatus === 'success'
      ? { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }
      : connStatus === 'error'
        ? { ios: 'exclamationmark.circle', android: 'error', web: 'error' }
        : { ios: 'dot.radiowaves.left.and.right', android: 'wifi_tethering', web: 'wifi_tethering' };

  return (
    <View style={styles.flex}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView
          style={styles.page}
          contentContainerStyle={[styles.pageContent, { padding: isXs ? 16 : 32 }]}
          keyboardShouldPersistTaps="handled">
          <View style={styles.column}>
            {/* ── Hero Banner ───────────────────────────────────────────── */}
            <OrgHeroBanner
              orgName={formData.orgName}
              logoUrl={logoUrl}
              logoFailed={logoFailed}
              onLogoError={() => setLogoFailed(true)}
              logoFile={logoFile}
              onPickLogo={pickLogo}
              onRemoveLogo={() => {
                setLogoFile(null);
                setLogoUrl('');
              }}
              dbLabel={dbType === 'String' ? 'Connection String' : 'X.509'}
              region={formData.region}
              compact={isXs}
            />

            {/* ── Identity card ─────────────────────────────────────────── */}
            <SectionCard
              icon={{ ios: 'building.2.fill', android: 'business', web: 'business' }}
              title="Organization Identity"
              subtitle="Name displayed across the platform"
              accentColor={C.primary}
              compact={isXs}>
              <OutlinedTextField
                label="Organization Name"
                value={formData.orgName}
                onChangeText={setField('orgName')}
                placeholder="Acme Corporation"
                autoCapitalize="words"
                startAdornment={
                  <SymbolView name={{ ios: 'building.2.fill', android: 'business', web: 'business' }} size={20} tintColor={C.primary} />
                }
              />
            </SectionCard>

            {/* ── Database card ─────────────────────────────────────────── */}
            <SectionCard
              icon={{ ios: 'server.rack', android: 'storage', web: 'storage' }}
              title="Database Configuration"
              subtitle="MongoDB connection credentials"
              accentColor={C.teal}
              compact={isXs}>
              <Text style={styles.overline} maxFontSizeMultiplier={1.3}>
                Authentication Type
              </Text>
              <View style={styles.toggleGroup} accessibilityRole="radiogroup">
                {(
                  [
                    ['String', 'Connection String'],
                    ['x509', 'X.509 Certificate'],
                  ] as const
                ).map(([value, label]) => {
                  const selected = dbType === value;
                  return (
                    <Pressable
                      key={value}
                      onPress={() => handleDbTypeChange(value)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      style={[styles.toggle, selected && styles.toggleSelected]}>
                      <Text style={[styles.toggleText, selected && styles.toggleTextSelected]} maxFontSizeMultiplier={1.3}>
                        {label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.grid}>
                <View style={{ width: '100%' }}>
                  <SecretField
                    label="MongoDB URL"
                    value={dbConfig.mongodbUrl}
                    onChangeText={(text) => setDbConfig((p) => ({ ...p, mongodbUrl: text }))}
                  />
                </View>
                <View style={{ width: half }}>
                  <OutlinedTextField
                    label="Database Name"
                    value={dbConfig.dbName}
                    onChangeText={(text) => setDbConfig((p) => ({ ...p, dbName: text }))}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>

              {/* X.509 file uploads */}
              {dbType === 'x509' ? (
                <View style={styles.certBlock}>
                  <Text style={[styles.overline, styles.certOverline]} maxFontSizeMultiplier={1.3}>
                    Certificate Files
                  </Text>
                  <View style={styles.stack12}>
                    <FileUploadZone
                      label="Client Certificate (.pem)"
                      existingPath={dbConfig.certPath}
                      file={dbConfig.certFile}
                      accentColor={C.teal}
                      onFileChange={(file) => setDbConfig((p) => ({ ...p, certFile: file }))}
                    />
                    <FileUploadZone
                      label="CA Certificate"
                      existingPath={dbConfig.caPath}
                      file={dbConfig.caFile}
                      accentColor={C.teal}
                      onFileChange={(file) => setDbConfig((p) => ({ ...p, caFile: file }))}
                    />
                  </View>
                </View>
              ) : null}

              {/* Test connection button */}
              <View style={styles.testRow}>
                <Pressable
                  onPress={handleTestConnection}
                  disabled={testingConn}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.testButton,
                    {
                      borderColor: testColor,
                      backgroundColor: connStatus ? alpha(testColor, 0.05) : pressed ? alpha(C.teal, 0.06) : 'transparent',
                    },
                    testingConn && styles.disabled,
                  ]}>
                  {testingConn ? (
                    <ActivityIndicator size="small" color={testColor} />
                  ) : (
                    <SymbolView name={testIcon} size={18} tintColor={testColor} />
                  )}
                  <Text style={[styles.testText, { color: testColor }]} maxFontSizeMultiplier={1.3}>
                    {testingConn
                      ? 'Testing…'
                      : connStatus === 'success'
                        ? 'Connected'
                        : connStatus === 'error'
                          ? 'Connection Failed'
                          : 'Test Connection'}
                  </Text>
                </Pressable>
                {connStatus ? (
                  <Text style={[styles.caption, { color: testColor }]} maxFontSizeMultiplier={1.4}>
                    {connStatus === 'success' ? 'Database is reachable' : 'Could not reach the database'}
                  </Text>
                ) : null}
              </View>
            </SectionCard>

            {/* ── AWS S3 card ───────────────────────────────────────────── */}
            <SectionCard
              icon={{ ios: 'cloud', android: 'cloud_queue', web: 'cloud_queue' }}
              title="AWS S3 Configuration"
              subtitle="Cross-account bucket access via IAM role"
              accentColor={C.orange}
              compact={isXs}>
              <View style={styles.grid}>
                <View style={{ width: half }}>
                  <SecretField label="Role ARN" value={formData.roleArn} onChangeText={setField('roleArn')} />
                </View>
                <View style={{ width: half }}>
                  <SecretField label="External ID" value={formData.externalId} onChangeText={setField('externalId')} />
                </View>
                <View style={{ width: half }}>
                  <OutlinedTextField
                    label="Bucket Name"
                    value={formData.bucket}
                    onChangeText={setField('bucket')}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
                <View style={{ width: half }}>
                  <OutlinedTextField
                    label="Region"
                    value={formData.region}
                    onChangeText={setField('region')}
                    placeholder="us-east-1"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
                <View style={{ width: half }}>
                  <OutlinedTextField
                    label="OpenAI API Key"
                    value={openaiFocused ? formData.openaiApiKey : 'x'.repeat(formData.openaiApiKey?.length || 0)}
                    onChangeText={(text) => {
                      if (openaiFocused) setField('openaiApiKey')(text);
                    }}
                    onFocus={() => setOpenaiFocused(true)}
                    onBlur={() => setOpenaiFocused(false)}
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>
            </SectionCard>

            {/* ── Org Template card ─────────────────────────────────────── */}
            <OrgTemplatesCard onMessage={notify} compact={isXs} />

            {/* ── Capabilities card (saves on its own) ──────────────────── */}
            <OrgCapabilitiesCard onMessage={notify} compact={isXs} />

            {/* ── Save row ──────────────────────────────────────────────── */}
            <View style={styles.saveRow}>
              <SaveButton onPress={handleSubmit} loading={loading} />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Toast {...snackbar} onClose={closeSnackbar} duration={4000} />
    </View>
  );
}
