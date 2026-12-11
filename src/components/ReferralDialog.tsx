import { LinearGradient } from 'expo-linear-gradient';
import { SymbolView } from 'expo-symbols';
import { Modal, StyleSheet, Text, View } from 'react-native';

import { Pressable } from '@/components/Pressable';

const BP_NAVY = '#0a1628';
const BP_PRIMARY = '#185FA5';
const BP_HEADING = '#16223f';
const GREEN = '#16a34a';

type ReferralDialogProps = {
  open: boolean;
  onClose: () => void;
  /** Opens Admin › Referral Rewards. */
  onViewRewards: () => void;
};

/**
 * "Refer & Earn" dialog opened from the admin top bar, with the same props as
 * the web ReferralDialog (open, onClose, onViewRewards).
 *
 * The web ReferralDialog.jsx was not shared, so this shows the basics only:
 * what Refer & Earn is and a way to the Referral Rewards page. Send the web
 * file to get its referral link / code and sharing options here too.
 */
export default function ReferralDialog({ open, onClose, onViewRewards }: ReferralDialogProps) {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close dialog">
        <Pressable style={styles.card} onPress={() => {}} accessibilityViewIsModal>
          <LinearGradient colors={[BP_NAVY, BP_PRIMARY]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
            <View style={styles.heroIcon}>
              <SymbolView name={{ ios: 'gift.fill', android: 'card_giftcard', web: 'card_giftcard' }} size={28} tintColor="#fff" />
            </View>
            <Text style={styles.heroTitle} maxFontSizeMultiplier={1.3} accessibilityRole="header">
              Refer &amp; Earn
            </Text>
            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={styles.close}>
              <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} size={18} tintColor="#fff" />
            </Pressable>
          </LinearGradient>

          <View style={styles.body}>
            <Text style={styles.text} maxFontSizeMultiplier={1.4}>
              Invite other organizations to Botsplanet and earn coins when they join.
            </Text>
            <View style={styles.note}>
              <SymbolView
                name={{ ios: 'bitcoinsign.circle', android: 'toll', web: 'toll' }}
                size={18}
                tintColor={GREEN}
              />
              <Text style={styles.noteText} maxFontSizeMultiplier={1.4}>
                Coins you earn are added to your wallet and listed under Referral Rewards.
              </Text>
            </View>
          </View>

          <View style={styles.actions}>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              style={({ pressed }) => [styles.button, pressed && styles.cancelPressed]}>
              <Text style={styles.cancelText} maxFontSizeMultiplier={1.3}>
                Close
              </Text>
            </Pressable>
            <Pressable
              onPress={onViewRewards}
              accessibilityRole="button"
              style={({ pressed }) => [styles.button, styles.primary, pressed && styles.primaryPressed]}>
              <Text style={styles.primaryText} maxFontSizeMultiplier={1.3}>
                View rewards
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    boxShadow: '0px 11px 15px -7px rgba(0,0,0,0.2), 0px 24px 38px 3px rgba(0,0,0,0.14)',
  },
  hero: {
    alignItems: 'center',
    paddingTop: 24,
    paddingBottom: 20,
    paddingHorizontal: 24,
    gap: 10,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
  },
  close: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  body: {
    padding: 20,
    gap: 14,
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
    color: BP_HEADING,
    textAlign: 'center',
  },
  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#f0fdf4',
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: '#166534',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    paddingHorizontal: 20,
    paddingBottom: 18,
  },
  button: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelPressed: {
    backgroundColor: 'rgba(24,95,165,0.08)',
  },
  cancelText: {
    color: BP_PRIMARY,
    fontSize: 14,
    fontWeight: '600',
  },
  primary: {
    backgroundColor: BP_PRIMARY,
    paddingHorizontal: 20,
  },
  primaryPressed: {
    backgroundColor: '#124a82',
  },
  primaryText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
});
