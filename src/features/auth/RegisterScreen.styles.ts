import { StyleSheet } from 'react-native';

import { BrandColors } from '@/constants/colors';

/** Layout styles of the Register page (RegisterScreen.tsx). */
export const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: {
    flex: 1,
    backgroundColor: BrandColors.screenBackground,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  card: {
    backgroundColor: BrandColors.white,
    boxShadow:
      '0px 8px 10px -5px rgba(0,0,0,0.2), 0px 16px 24px 2px rgba(0,0,0,0.14), 0px 6px 30px 5px rgba(0,0,0,0.12)',
  },
  closeButton: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  closeButtonPressed: {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  subtitle: {
    color: BrandColors.textSecondary,
    fontSize: 12,
    marginBottom: 20,
  },
  subtitleStrong: {
    // The web renders this line with MUI's h6 style, which is medium weight.
    fontWeight: '500',
  },
  lastField: {
    marginBottom: 24,
  },
  centerColumn: {
    alignItems: 'center',
    marginTop: 8,
  },
  nextButton: {
    paddingHorizontal: 48,
    paddingVertical: 8,
  },
  nextButtonText: {
    fontSize: 13,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 16,
  },
  rowButton: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 8,
  },
  rowButtonText: {
    fontSize: 14,
  },
  outlinedButton: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: BrandColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlinedButtonPressed: {
    borderColor: BrandColors.primaryPressed,
    backgroundColor: BrandColors.primaryTint,
  },
  outlinedButtonText: {
    color: BrandColors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  loginRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  loginText: {
    fontSize: 12,
    color: BrandColors.textSecondary,
  },
  loginLink: {
    fontSize: 12,
    fontWeight: '600',
    color: BrandColors.primary,
  },
});
