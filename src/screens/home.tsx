import { View } from 'react-native';
import {
  ActionLink,
  AppText,
  Destination,
  Page,
  styles,
} from '@/components/ui';

export function HomeScreen() {
  return (
    <Page
      title="Your neighborhood, closer."
      description="A home for the stores you know."
    >
      <View style={[styles.panel, styles.notice]}>
        <AppText accessibilityRole="header" aria-level={2} variant="heading">
          The neighborhood is taking shape
        </AppText>
        <AppText>
          You can explore Paninda’s navigation now. Store discovery, shopping
          and sign-in aren’t available in this preview.
        </AppText>
        <ActionLink href="/about">What’s in this preview</ActionLink>
      </View>
      <View style={styles.row}>
        <View style={styles.mainColumn}>
          <AppText accessibilityRole="header" aria-level={2} variant="heading">
            Find your way around
          </AppText>
          <Destination
            href="/saved-stores"
            title="Saved Stores"
            description="A future home for the neighborhood stores you return to."
          />
          <Destination
            href="/your-store"
            title="Your store"
            description="See where your shop’s workspace will take shape."
          />
        </View>
        <View style={[styles.panel, styles.sideColumn]}>
          <AppText accessibilityRole="header" aria-level={2} variant="heading">
            Built around local stores
          </AppText>
          <AppText>
            Paninda is being built for everyday shopping and the people behind
            the counter.
          </AppText>
          <AppText style={styles.secondary}>
            Coming later: shop discovery, product availability and reservations.
            No live stores are listed yet.
          </AppText>
        </View>
      </View>
    </Page>
  );
}
