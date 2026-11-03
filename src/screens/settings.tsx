import { View } from 'react-native';
import {
  ActionLink,
  AppText,
  Destination,
  Page,
  styles,
} from '@/components/ui';
import type { PublicConfig } from '@/lib/config/public-config';
import { colors } from '@/theme/tokens';
import { useAuth } from '@/lib/auth/provider';

export function SettingsScreen({ config }: { config: PublicConfig }) {
  const { session, status } = useAuth();
  return (
    <Page
      title="Settings"
      description="About this build and its connection setup."
    >
      <View style={styles.section}>
        <AppText accessibilityRole="header" aria-level={2} variant="heading">
          Account
        </AppText>
        <AppText>
          {session
            ? 'You’re signed in to Paninda.'
            : status === 'loading'
              ? 'Restoring your session…'
              : 'Browse as a guest, or open Account to sign in.'}
        </AppText>
        <ActionLink href="/account" secondary>
          Open Account
        </ActionLink>
      </View>
      <View style={styles.panel}>
        <AppText accessibilityRole="header" aria-level={2} variant="heading">
          Development setup
        </AppText>
        <AppText
          accessibilityLiveRegion="polite"
          style={
            config.status === 'invalid' ? { color: colors.danger } : undefined
          }
        >
          {config.status === 'ready'
            ? 'Public configuration is present. A backend connection has not been tested.'
            : config.message}
        </AppText>
        <ActionLink
          secondary
          href="https://github.com/jonvincentdin/paninda/blob/main/docs/development-setup.md"
        >
          Open the setup guide
        </ActionLink>
        <AppText variant="caption" style={styles.secondary}>
          The guide requires access to the private Paninda repository.
          Configuration values are never shown here.
        </AppText>
      </View>
      <Destination
        href="/about"
        title="About this preview"
        description="What works now, and what is still in preparation."
      />
      <Destination
        href="/design-system"
        title="Component preview"
        description="Try sample controls, product displays and feedback states."
      />
    </Page>
  );
}
