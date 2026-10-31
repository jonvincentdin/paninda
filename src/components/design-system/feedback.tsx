import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui';
import { Button } from './controls';
import { colors, radii, spacing, statusColors } from '@/theme/tokens';

export type Tone = keyof typeof statusColors;
const tones = new Map<string, (typeof statusColors)[Tone]>(
  Object.entries(statusColors),
);

export function Badge({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: Tone;
}) {
  const palette = tones.get(tone) ?? statusColors.neutral;
  return (
    <View style={[styles.badge, { backgroundColor: palette.background }]}>
      <AppText variant="caption" style={{ color: palette.foreground }}>
        {label}
      </AppText>
    </View>
  );
}

export function LoadingState({
  label = 'Loading products…',
}: {
  label?: string;
}) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityState={{ busy: true }}
      aria-busy
      style={styles.state}
    >
      <AppText accessibilityLiveRegion="polite">{label}</AppText>
      <View accessible={false} style={styles.skeleton} />
      <View accessible={false} style={[styles.skeleton, { width: '65%' }]} />
    </View>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: { label: string; onPress: () => void };
}) {
  return (
    <View style={styles.state}>
      <AppText variant="heading" accessibilityRole="header" aria-level={2}>
        {title}
      </AppText>
      <AppText>{description}</AppText>
      {action && (
        <Button variant="secondary" onPress={action.onPress}>
          {action.label}
        </Button>
      )}
    </View>
  );
}

export function ErrorState({
  title = 'Products could not load',
  description,
  onRetry,
}: {
  title?: string;
  description: string;
  onRetry: () => void;
}) {
  return (
    <View style={styles.state}>
      <AppText
        variant="heading"
        accessibilityRole="alert"
        style={{ color: colors.danger }}
      >
        {title}
      </AppText>
      <AppText>{description}</AppText>
      <Button onPress={onRetry}>Try again</Button>
    </View>
  );
}

export function SyncNotice({
  state,
}: {
  state: 'offline' | 'pending' | 'synced';
}) {
  const content =
    state === 'offline'
      ? 'Offline — shown information may be out of date.'
      : state === 'pending'
        ? 'Changes are waiting to sync.'
        : 'Changes are synced.';
  return (
    <View accessibilityLiveRegion="polite">
      <Badge
        label={content}
        tone={state === 'synced' ? 'success' : 'warning'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignSelf: 'flex-start',
    flexShrink: 1,
  },
  state: { gap: spacing.md, paddingVertical: spacing.md },
  skeleton: {
    height: 16,
    width: '85%',
    maxWidth: 360,
    backgroundColor: colors.lavender,
    borderRadius: radii.control,
  },
});
