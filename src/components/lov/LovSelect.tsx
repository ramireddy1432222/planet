import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  Keyboard,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type StyleProp,
  type TextInputInstance,
  type ViewStyle,
} from 'react-native';

import { Pressable } from '@/components/Pressable';
import { FormTextField, type FieldVariant } from '@/components/FormTextField';
import { BrandColors } from '@/constants/colors';
import { useLov, useLovLookup } from '@/context/LovContext';

type LovSelectProps = {
  /** List of Values type, for example `COUNTRY` or `INDUSTRY`. */
  listType: string;
  label: string;
  /** The selected value's code. */
  value: string;
  onChange: (code: string) => void;
  variant?: FieldVariant;
  /** Style for the outer wrapper, for example a different bottom margin. */
  containerStyle?: StyleProp<ViewStyle>;
};

/** Matches MUI's option height on touch screens. */
const OPTION_HEIGHT = 48;
/** MUI's listbox has 8px padding above and below the options. */
const LIST_PADDING = 8;
/** MUI caps the list at 40% of the viewport height. */
const MAX_HEIGHT_RATIO = 0.4;
const GAP = 2;
const EDGE_MARGIN = 8;

/**
 * A dropdown for a List of Values that works like the web's MUI Autocomplete:
 * the list opens attached to the field (below it, or above when there is more
 * room there), typing filters the list, and it stores the code but shows the label.
 */
export function LovSelect({
  listType,
  label,
  value,
  onChange,
  variant = 'white',
  containerStyle,
}: LovSelectProps) {
  const options = useLov(listType);
  const lookup = useLovLookup();
  const { height: windowHeight } = useWindowDimensions();

  const anchorRef = useRef<ComponentRef<typeof View>>(null);
  const inputRef = useRef<TextInputInstance>(null);

  const [open, setOpen] = useState(false);
  /** Text the user has typed since opening; null means nothing typed, so show every option. */
  const [query, setQuery] = useState<string | null>(null);
  const [placement, setPlacement] = useState<'below' | 'above'>('below');
  const [available, setAvailable] = useState(windowHeight * MAX_HEIGHT_RATIO);

  const selectedLabel = value ? (lookup(listType, value)?.label ?? value) : '';

  const filtered = useMemo(() => {
    const q = query?.trim().toLowerCase();
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  }, [options, query]);

  const contentHeight = filtered.length
    ? filtered.length * OPTION_HEIGHT + LIST_PADDING * 2
    : OPTION_HEIGHT;
  const listHeight = Math.min(contentHeight, windowHeight * MAX_HEIGHT_RATIO, Math.max(available, OPTION_HEIGHT * 2));

  /** Choose the side with room for the list, accounting for the keyboard. */
  const measure = useCallback(() => {
    anchorRef.current?.measureInWindow((_x, y, _w, h) => {
      const keyboard = Keyboard.isVisible() ? (Keyboard.metrics()?.height ?? 0) : 0;
      const below = windowHeight - keyboard - (y + h) - GAP - EDGE_MARGIN;
      const above = y - GAP - EDGE_MARGIN;
      const wanted = Math.min(contentHeight, windowHeight * MAX_HEIGHT_RATIO);
      const side = below >= wanted || below >= above ? 'below' : 'above';
      setPlacement(side);
      setAvailable(side === 'below' ? below : above);
    });
  }, [windowHeight, contentHeight]);

  // The keyboard opens after the field gets focus, so measure again when it moves.
  useEffect(() => {
    if (!open) return;
    measure();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const remeasure = () => {
      clearTimeout(timer);
      timer = setTimeout(measure, 60);
    };
    const show = Keyboard.addListener('keyboardDidShow', remeasure);
    const hide = Keyboard.addListener('keyboardDidHide', remeasure);
    return () => {
      clearTimeout(timer);
      show.remove();
      hide.remove();
    };
  }, [open, measure]);

  const close = () => {
    setOpen(false);
    setQuery(null);
  };

  const select = (code: string) => {
    onChange(code);
    close();
    inputRef.current?.blur();
  };

  const toggle = () => {
    if (open) inputRef.current?.blur();
    else inputRef.current?.focus();
  };

  return (
    <View
      ref={anchorRef}
      collapsable={false}
      style={[styles.wrapper, open && styles.wrapperOpen, containerStyle]}>
      <FormTextField
        ref={inputRef}
        label={label}
        variant={variant}
        value={open ? (query ?? selectedLabel) : selectedLabel}
        onChangeText={setQuery}
        onFocus={() => setOpen(true)}
        onBlur={close}
        autoCorrect={false}
        autoComplete="off"
        returnKeyType="done"
        accessibilityHint="Type to filter, then choose from the list"
        accessibilityState={{ expanded: open }}
        containerStyle={styles.field}
        right={
          <Pressable
            onPress={toggle}
            accessibilityRole="button"
            accessibilityLabel={open ? `Close ${label} list` : `Open ${label} list`}
            hitSlop={4}
            style={[styles.chevronButton, open && styles.chevronButtonOpen]}>
            <SymbolView
              name={{ ios: 'chevron.down', android: 'keyboard_arrow_down', web: 'keyboard_arrow_down' }}
              size={20}
              tintColor={BrandColors.icon}
              style={open ? styles.chevronUp : undefined}
            />
          </Pressable>
        }
      />

      {open ? (
        <View
          style={[
            styles.popup,
            placement === 'below' ? styles.popupBelow : styles.popupAbove,
            { height: listHeight },
          ]}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled
            persistentScrollbar
            contentContainerStyle={styles.listContent}>
            {filtered.length === 0 ? (
              <Text style={styles.empty} maxFontSizeMultiplier={1.4}>
                No options
              </Text>
            ) : (
              filtered.map((item) => {
                const selected = item.code === value;
                return (
                  <Pressable
                    key={item.code}
                    onPress={() => select(item.code)}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    style={({ pressed }) => [
                      styles.option,
                      selected && styles.optionSelected,
                      pressed && styles.optionPressed,
                    ]}>
                    <Text style={styles.optionText} numberOfLines={1} maxFontSizeMultiplier={1.4}>
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })
            )}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
  },
  wrapperOpen: {
    // Draw the open list above the fields that come after it.
    zIndex: 100,
    elevation: 100,
  },
  field: {
    marginBottom: 0,
  },
  chevronButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronButtonOpen: {
    backgroundColor: 'rgba(0, 0, 0, 0.04)',
  },
  chevronUp: {
    transform: [{ rotate: '180deg' }],
  },
  popup: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: BrandColors.white,
    borderRadius: 4,
    overflow: 'hidden',
    boxShadow:
      '0px 5px 5px -3px rgba(0,0,0,0.2), 0px 8px 10px 1px rgba(0,0,0,0.14), 0px 3px 14px 2px rgba(0,0,0,0.12)',
  },
  popupBelow: {
    top: '100%',
    marginTop: GAP,
  },
  popupAbove: {
    bottom: '100%',
    marginBottom: GAP,
  },
  listContent: {
    paddingVertical: LIST_PADDING,
  },
  option: {
    minHeight: OPTION_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  optionSelected: {
    backgroundColor: 'rgba(0, 153, 255, 0.08)',
  },
  optionPressed: {
    backgroundColor: 'rgba(0, 0, 0, 0.04)',
  },
  optionText: {
    fontSize: 16,
    color: BrandColors.textPrimary,
  },
  empty: {
    fontSize: 16,
    color: BrandColors.textSecondary,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
});
