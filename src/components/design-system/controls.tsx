import { useId, useState, type PropsWithChildren } from 'react';
import {
  Pressable,
  Platform,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { AppText } from '@/components/ui';
import { colors, controls, layout, radii, spacing } from '@/theme/tokens';
import { useFontsReady } from '@/theme/fonts';

export function Button({
  children,
  onPress,
  variant = 'primary',
  disabled = false,
  busy = false,
  accessibilityLabel,
}: PropsWithChildren<{
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  busy?: boolean;
  accessibilityLabel?: string;
}>) {
  const unavailable = disabled || busy;
  const [hovered, setHovered] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: unavailable, busy }}
      aria-busy={busy}
      disabled={unavailable}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onPress={() => {
        if (!unavailable) onPress();
      }}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.secondaryButton,
        variant === 'danger' && styles.dangerButton,
        hovered && !unavailable && { opacity: controls.hoverOpacity },
        unavailable && { opacity: controls.disabledOpacity },
        pressed && { opacity: controls.pressedOpacity },
      ]}
    >
      <AppText
        variant="label"
        style={variant !== 'secondary' ? styles.whiteText : undefined}
      >
        {busy ? 'Working…' : children}
      </AppText>
    </Pressable>
  );
}

export function Field({
  label,
  hint,
  error,
  disabled = false,
  containerStyle,
  ...props
}: TextInputProps & {
  label: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}) {
  const id = useId();
  const fontsReady = useFontsReady();
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.field, containerStyle]}>
      <AppText nativeID={`${id}-label`} variant="label">
        {label}
      </AppText>
      <TextInput
        {...props}
        nativeID={id}
        accessibilityLabel={label}
        accessibilityHint={error || hint}
        accessibilityState={{ disabled }}
        aria-disabled={disabled}
        aria-invalid={Boolean(error)}
        editable={!disabled && props.editable !== false}
        placeholderTextColor={colors.secondary}
        selectionColor={colors.strong}
        onFocus={(event) => {
          setFocused(true);
          props.onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          props.onBlur?.(event);
        }}
        style={[
          styles.input,
          {
            fontFamily: fontsReady
              ? Platform.OS === 'web'
                ? 'Inter, system-ui, sans-serif'
                : 'Inter'
              : Platform.OS === 'ios'
                ? 'System'
                : Platform.OS === 'web'
                  ? 'system-ui'
                  : 'sans-serif',
          },
          focused && styles.focused,
          Boolean(error) && styles.invalid,
          disabled && { opacity: controls.disabledOpacity },
          props.style,
        ]}
      />
      {(error || hint) && (
        <AppText
          variant="caption"
          accessibilityRole={error ? 'alert' : undefined}
          style={{ color: error ? colors.danger : colors.secondary }}
        >
          {error || hint}
        </AppText>
      )}
    </View>
  );
}

export function SearchField(
  props: Omit<Parameters<typeof Field>[0], 'label'> & { label?: string },
) {
  return (
    <Field
      label="Search products"
      placeholder="Search by product name"
      returnKeyType="search"
      autoCapitalize="none"
      {...props}
    />
  );
}

export function ChoiceGroup<T extends string>({
  label,
  value,
  options: choices,
  onChange,
  disabled = false,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string; disabled?: boolean }[];
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  const options = disabled
    ? choices.map((option) => ({ ...option, disabled: true }))
    : choices;
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={styles.choices}
    >
      {options.map((option) => (
        <Pressable
          key={option.value}
          accessibilityRole="radio"
          accessibilityLabel={option.label}
          aria-checked={option.value === value}
          aria-disabled={Boolean(option.disabled)}
          accessibilityState={{
            checked: option.value === value,
            disabled: Boolean(option.disabled),
          }}
          disabled={option.disabled}
          tabIndex={option.value === value ? 0 : -1}
          {...(Platform.OS === 'web'
            ? {
                onKeyDown: (
                  event: Parameters<
                    NonNullable<PressableProps['onKeyDown']>
                  >[0],
                ) => {
                  const key = event.nativeEvent.key;
                  if (
                    ![
                      'ArrowRight',
                      'ArrowDown',
                      'ArrowLeft',
                      'ArrowUp',
                      'Home',
                      'End',
                    ].includes(key)
                  )
                    return;
                  event.preventDefault();
                  const enabled = options.filter((item) => !item.disabled);
                  const current = enabled.findIndex(
                    (item) => item.value === value,
                  );
                  const offset =
                    key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 1;
                  const index =
                    key === 'Home'
                      ? 0
                      : key === 'End'
                        ? enabled.length - 1
                        : (current + offset + enabled.length) % enabled.length;
                  const next = enabled.at(index);
                  if (next && event.currentTarget instanceof HTMLElement) {
                    onChange(next.value);
                    const radios =
                      event.currentTarget.parentElement?.querySelectorAll<HTMLElement>(
                        '[role="radio"]:not([aria-disabled="true"])',
                      );
                    radios?.item(index)?.focus();
                  }
                },
              }
            : {})}
          onPress={() => onChange(option.value)}
          style={({ pressed }) => [
            styles.choice,
            option.value === value && styles.selected,
            option.disabled && { opacity: controls.disabledOpacity },
            pressed && { opacity: controls.pressedOpacity },
          ]}
        >
          <AppText variant="label">{option.label}</AppText>
        </Pressable>
      ))}
    </View>
  );
}

export function QuantityControl({
  value,
  onChange,
  min = 0,
  max,
  label = 'Quantity',
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max: number;
  label?: string;
}) {
  const valid =
    [value, min, max].every(Number.isSafeInteger) &&
    min >= 0 &&
    max >= min &&
    value >= min &&
    value <= max;
  return (
    <View style={styles.quantity}>
      <Button
        variant="secondary"
        accessibilityLabel={`Decrease ${label.toLowerCase()}`}
        disabled={!valid || value <= min}
        onPress={() => onChange(value - 1)}
      >
        −
      </Button>
      <AppText
        accessibilityLiveRegion="polite"
        accessibilityLabel={`${label}: ${valid ? value : 'unavailable'}`}
        style={styles.quantityValue}
      >
        {valid ? value : '—'}
      </AppText>
      <Button
        variant="secondary"
        accessibilityLabel={`Increase ${label.toLowerCase()}`}
        disabled={!valid || value >= max}
        onPress={() => onChange(value + 1)}
      >
        +
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: layout.touch,
    minWidth: layout.touch,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: radii.control,
    backgroundColor: colors.action,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    flexShrink: 1,
  },
  secondaryButton: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dangerButton: { backgroundColor: colors.danger },
  whiteText: { color: colors.white },
  field: { gap: spacing.sm, width: '100%', maxWidth: layout.proseWidth },
  input: {
    minHeight: controls.inputMinHeight,
    borderWidth: controls.focusWidth,
    borderColor: colors.secondary,
    borderRadius: radii.control,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    backgroundColor: colors.white,
    color: colors.ink,
    fontSize: 16,
    lineHeight: 26,
  },
  focused: { borderColor: colors.strong },
  invalid: { borderColor: colors.danger },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  choice: {
    minHeight: layout.touch,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: radii.control,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  selected: { backgroundColor: colors.subtle, borderColor: colors.strong },
  quantity: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  quantityValue: {
    minWidth: 32,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});
