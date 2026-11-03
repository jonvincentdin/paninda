import { View } from 'react-native';
import { ActionLink, AppText, Page, styles } from '@/components/ui';

export const generateMetadata = () => ({
  title: 'About this preview · Paninda',
});

export default function About() {
  return (
    <>
      <Page
        title="About this preview"
        description="An early look at Paninda, built around your neighborhood."
      >
        <View style={styles.panel}>
          <AppText accessibilityRole="header" aria-level={2} variant="heading">
            Available now
          </AppText>
          <AppText>
            Explore Home, Saved Stores, Your store and Settings. The layout
            adapts to phones and larger screens, with a shared navigation
            structure.
          </AppText>
        </View>
        <View style={styles.section}>
          <AppText accessibilityRole="header" aria-level={2} variant="heading">
            Still in preparation
          </AppText>
          <AppText>
            Account access requires a configured development backend. Real
            stores, product discovery, inventory and reservations are still in
            preparation. This build does not create orders, take payments or
            store personal shopping data.
          </AppText>
        </View>
        <ActionLink href="/">Back to Home</ActionLink>
      </Page>
    </>
  );
}
