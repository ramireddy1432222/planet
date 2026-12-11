import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Pressable } from '@/components/Pressable';
import { OutlinedTextField } from '@/components/OutlinedTextField';

type SecretFieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
};

/**
 * Text field for a secret: shows dots (at most 24) until it is focused or the
 * eye button is pressed, like the web SecretField.
 */
export function SecretField({ label, value, onChangeText }: SecretFieldProps) {
  const [show, setShow] = useState(false);
  const masked = value ? '•'.repeat(Math.min(value.length, 24)) : '';

  return (
    <OutlinedTextField
      label={label}
      value={show ? value : masked}
      onChangeText={(text) => {
        // Only take edits while the real value is showing.
        if (show) onChangeText(text);
      }}
      onFocus={() => setShow(true)}
      onBlur={() => setShow(false)}
      autoCapitalize="none"
      autoCorrect={false}
      endAdornment={
        <Pressable
          onPress={() => setShow((s) => !s)}
          accessibilityRole="button"
          accessibilityLabel={show ? `Hide ${label}` : `Show ${label}`}
          hitSlop={8}
          style={styles.eye}>
          <SymbolView
            name={
              show
                ? { ios: 'eye.slash.fill', android: 'visibility_off', web: 'visibility_off' }
                : { ios: 'eye.fill', android: 'visibility', web: 'visibility' }
            }
            size={20}
            tintColor="rgba(0,0,0,0.54)"
          />
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  eye: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
