import { useEffect, useId, useRef } from 'react';
import { View } from 'react-native';
import { AppText } from '@/components/ui';
import { Button } from './controls';
import { colors, radii, spacing } from '@/theme/tokens';
import type { ConfirmationDialogProps } from './confirmation-dialog.types';

export function ConfirmationDialog({
  visible,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
  destructive = false,
}: ConfirmationDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (visible && !dialog.open) dialog.showModal();
    if (!visible && dialog.open) dialog.close();
  }, [visible]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return;
        const items = [
          ...event.currentTarget.querySelectorAll<HTMLElement>(
            'button:not(:disabled), [role="button"]:not([aria-disabled="true"]), [href], input:not(:disabled), [tabindex="0"]',
          ),
        ].filter((node) => node.checkVisibility());
        const first = items.at(0);
        const last = items.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      style={{
        width: 'min(560px, calc(100vw - 32px))',
        maxHeight: '85dvh',
        boxSizing: 'border-box',
        padding: spacing.lg,
        border: 0,
        borderRadius: radii.surface,
        background: colors.canvas,
        color: colors.ink,
      }}
    >
      <View style={{ gap: spacing.md }}>
        <AppText
          nativeID={`${id}-title`}
          variant="heading"
          accessibilityRole="header"
          aria-level={2}
        >
          {title}
        </AppText>
        <AppText nativeID={`${id}-description`}>{description}</AppText>
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: spacing.sm,
            justifyContent: 'flex-end',
          }}
        >
          <Button variant="secondary" onPress={onCancel}>
            Cancel
          </Button>
          <Button
            variant={destructive ? 'danger' : 'primary'}
            onPress={onConfirm}
          >
            {confirmLabel}
          </Button>
        </View>
      </View>
    </dialog>
  );
}
