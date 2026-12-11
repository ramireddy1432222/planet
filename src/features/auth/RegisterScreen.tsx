import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, Text, View, useWindowDimensions, type TextInputInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Pressable } from '@/components/Pressable';
import { FormTextField } from '@/components/FormTextField';
import { LovSelect } from '@/components/lov/LovSelect';
import { Toast, type ToastState } from '@/components/Toast';
import { BrandColors } from '@/constants/colors';
import { styles } from '@/features/auth/RegisterScreen.styles';
import { EyeToggle, ErrorText, PrimaryButton, StepDot, Title } from '@/features/auth/registerParts';
import api, { ApiError, isApiConfigured } from '@/services/api';

type FormData = {
  orgName: string;
  orgSize: string;
  location: string;
  industry: string;
  adminName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type CheckEmailResponse = { exists?: boolean };
type RegisterResponse = {
  message?: string;
  tenant?: { _id?: string };
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Soft blue backdrop, standing in for the blurred page behind the web modal. */
const SCREEN_GRADIENT = ['#B7C3E8', '#A1B1DE', '#8098D3'] as const;
/** The web app's `sm` breakpoint. */
const WIDE_SCREEN = 600;

const EMPTY_FORM: FormData = {
  orgName: '',
  orgSize: '',
  location: '',
  industry: '',
  adminName: '',
  email: '',
  password: '',
  confirmPassword: '',
};

function errorMessage(e: unknown, fallback: string): string {
  return e instanceof ApiError ? (e.data.message ?? fallback) : fallback;
}

export default function RegisterScreen() {
  const { width: screenWidth } = useWindowDimensions();
  const isWide = screenWidth >= WIDE_SCREEN;
  const cardWidth = Math.min(screenWidth - 32, isWide ? 400 : 360);

  const [step, setStep] = useState<1 | 2>(1);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [error, setError] = useState('');
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [toast, setToast] = useState<ToastState>({ open: false, message: '', severity: 'success' });

  const emailRef = useRef<TextInputInstance>(null);
  const orgSizeRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmRef = useRef<TextInputInstance>(null);
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    },
    [],
  );

  const setField = (field: keyof FormData) => (text: string) =>
    setForm((prev) => ({ ...prev, [field]: text }));

  const closeToast = useCallback(() => setToast((t) => ({ ...t, open: false })), []);

  const goToLogin = (params?: { useremail?: string; tenantId?: string }) => {
    router.replace(params ? { pathname: '/login', params } : '/login');
  };

  /** After sign-up the new admin lands on the admin panel. */
  const goToAdminPanel = () => {
    router.replace('/admin-dashboard');
  };

  const handleClose = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const handleNext = async () => {
    setError('');
    const { orgName, orgSize, location, industry } = form;
    const email = form.email.trim();
    if (!orgName.trim() || !email) {
      setError('Please enter organization name and email.');
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      setError('Please enter a valid email.');
      return;
    }

    // No backend address set yet: move on to the admin details step.
    if (!isApiConfigured) {
      setStep(2);
      return;
    }

    setCheckingEmail(true);
    try {
      const check = await api.post<CheckEmailResponse>('/register/check-email', { orgEmail: email });
      if (!check.data?.exists) {
        setStep(2);
        return;
      }

      const res = await api.post<RegisterResponse>('/register', {
        orgName,
        orgEmail: email,
        location,
        orgSize,
        industry,
      });
      setToast({
        open: true,
        message: `${res.data?.message || 'Organization added to your account'} — log in to open it`,
        severity: 'success',
      });
      redirectTimer.current = setTimeout(
        () => goToLogin({ useremail: email, tenantId: res.data?.tenant?._id }),
        1500,
      );
    } catch (e) {
      setError(errorMessage(e, 'Something went wrong. Try again.'));
    } finally {
      setCheckingEmail(false);
    }
  };

  const handleBack = () => {
    setError('');
    setStep(1);
  };

  const handleSignup = async () => {
    setError('');
    const { orgName, orgSize, location, industry, adminName, email, password, confirmPassword } = form;
    if (!orgName || !adminName || !email || !password) {
      setError('Please fill required fields.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    // No backend address set yet: nothing to save, go straight to the admin panel.
    if (!isApiConfigured) {
      setToast({ open: true, message: 'Registration successfully completed', severity: 'success' });
      redirectTimer.current = setTimeout(goToAdminPanel, 1500);
      return;
    }

    setSubmitting(true);
    try {
      await api.post<RegisterResponse>('/register', {
        orgName,
        orgEmail: email.trim(),
        userName: adminName,
        password,
        location,
        orgSize,
        industry,
      });
      setToast({ open: true, message: 'Registration successfully completed', severity: 'success' });
      redirectTimer.current = setTimeout(goToAdminPanel, 2000);
    } catch (e) {
      const detail = e instanceof ApiError ? e.data.error : undefined;
      const message = errorMessage(e, 'Registration failed. Try again.');
      setError(message + (detail ? ` (${detail})` : ''));
      setToast({ open: true, message, severity: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <LinearGradient colors={SCREEN_GRADIENT} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.screen}>
      <SafeAreaView style={styles.flex} edges={['top', 'bottom', 'left', 'right']}>
        <KeyboardAvoidingView behavior="padding" style={styles.flex}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}>
            <View
              style={[
                styles.card,
                {
                  width: cardWidth,
                  borderRadius: isWide ? 20 : 16,
                  paddingVertical: isWide ? 32 : 24,
                  paddingHorizontal: isWide ? 32 : 18,
                },
              ]}>
              <Pressable
                onPress={handleClose}
                accessibilityRole="button"
                accessibilityLabel="Close"
                hitSlop={4}
                style={({ pressed }) => [styles.closeButton, pressed && styles.closeButtonPressed]}>
                <SymbolView
                  name={{ ios: 'xmark', android: 'close', web: 'close' }}
                  size={18}
                  tintColor={BrandColors.textMuted}
                />
              </Pressable>

              <Title />

              <View style={styles.dots} accessibilityLabel={`Step ${step} of 2`}>
                <StepDot active={step === 1} />
                <StepDot active={step === 2} />
              </View>

              {step === 1 ? (
                <>
                  <Text style={styles.subtitle} maxFontSizeMultiplier={1.4}>
                    Enter your organization details
                  </Text>

                  <FormTextField
                    label="Organization Name"
                    variant="white"
                    value={form.orgName}
                    onChangeText={(text) =>
                      setForm((prev) => ({ ...prev, orgName: text.replace(/\b\w/g, (c) => c.toUpperCase()) }))
                    }
                    autoCapitalize="words"
                    autoComplete="organization"
                    textContentType="organizationName"
                    returnKeyType="next"
                    submitBehavior="submit"
                    onSubmitEditing={() => emailRef.current?.focus()}
                  />

                  <FormTextField
                    ref={emailRef}
                    label="Email"
                    variant="blue"
                    value={form.email}
                    onChangeText={setField('email')}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    textContentType="emailAddress"
                    returnKeyType="next"
                    submitBehavior="submit"
                    onSubmitEditing={() => orgSizeRef.current?.focus()}
                  />

                  <FormTextField
                    ref={orgSizeRef}
                    label="Organization Size"
                    variant="blue"
                    value={form.orgSize}
                    onChangeText={setField('orgSize')}
                    returnKeyType="done"
                  />

                  <LovSelect
                    listType="COUNTRY"
                    label="Location"
                    variant="white"
                    value={form.location}
                    onChange={setField('location')}
                  />

                  <LovSelect
                    listType="INDUSTRY"
                    label="Industry"
                    variant="blue"
                    value={form.industry}
                    onChange={setField('industry')}
                    containerStyle={styles.lastField}
                  />

                  <View style={styles.centerColumn}>
                    <PrimaryButton
                      label={checkingEmail ? 'Checking...' : 'Next'}
                      onPress={handleNext}
                      disabled={checkingEmail}
                      style={styles.nextButton}
                      textStyle={styles.nextButtonText}
                    />

                    {error ? <ErrorText message={error} /> : null}

                    <View style={styles.loginRow}>
                      <Text style={styles.loginText} maxFontSizeMultiplier={1.4}>
                        Already Registered?{' '}
                      </Text>
                      <Pressable
                        onPress={() => goToLogin()}
                        accessibilityRole="link"
                        hitSlop={12}>
                        <Text style={styles.loginLink} maxFontSizeMultiplier={1.4}>
                          Login
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                </>
              ) : (
                <>
                  <Text style={[styles.subtitle, styles.subtitleStrong]} maxFontSizeMultiplier={1.4}>
                    Enter admin account details
                  </Text>

                  <FormTextField
                    label="Admin Name"
                    variant="white"
                    value={form.adminName}
                    onChangeText={setField('adminName')}
                    autoCapitalize="words"
                    autoComplete="name"
                    textContentType="name"
                    returnKeyType="next"
                    submitBehavior="submit"
                    onSubmitEditing={() => passwordRef.current?.focus()}
                  />

                  <FormTextField
                    ref={passwordRef}
                    label="Password"
                    variant="blue"
                    value={form.password}
                    onChangeText={setField('password')}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="new-password"
                    textContentType="newPassword"
                    returnKeyType="next"
                    submitBehavior="submit"
                    onSubmitEditing={() => confirmRef.current?.focus()}
                    right={
                      <EyeToggle visible={showPassword} onToggle={() => setShowPassword((v) => !v)} />
                    }
                  />

                  <FormTextField
                    ref={confirmRef}
                    label="Confirm Password"
                    variant="white"
                    value={form.confirmPassword}
                    onChangeText={setField('confirmPassword')}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="new-password"
                    textContentType="newPassword"
                    returnKeyType="done"
                    onSubmitEditing={handleSignup}
                    containerStyle={styles.lastField}
                    right={
                      <EyeToggle
                        visible={showConfirmPassword}
                        onToggle={() => setShowConfirmPassword((v) => !v)}
                      />
                    }
                  />

                  <View style={styles.buttonRow}>
                    <Pressable
                      onPress={handleBack}
                      accessibilityRole="button"
                      style={({ pressed }) => [styles.outlinedButton, pressed && styles.outlinedButtonPressed]}>
                      <Text style={styles.outlinedButtonText} maxFontSizeMultiplier={1.3}>
                        Back
                      </Text>
                    </Pressable>
                    <PrimaryButton
                      label={submitting ? 'Signing up...' : 'Sign up'}
                      onPress={handleSignup}
                      disabled={submitting}
                      style={styles.rowButton}
                      textStyle={styles.rowButtonText}
                    />
                  </View>

                  {error ? <ErrorText message={error} align="left" /> : null}
                </>
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <Toast {...toast} onClose={closeToast} />
    </LinearGradient>
  );
}
