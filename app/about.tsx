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
            With a connected backend, browse published stores and products,
            compare store prices, open product codes and keep Saved Stores after
            signing in. Unconfigured builds show labeled sample products.
          </AppText>
        </View>
        <View style={styles.section}>
          <AppText accessibilityRole="header" aria-level={2} variant="heading">
            Still in preparation
          </AppText>
          <AppText>
            Seller tools, inventory and reservations are still in preparation.
            This build does not create orders or take payments. Store listings
            describe availability; confirm it with the store before visiting.
          </AppText>
        </View>
        <ActionLink href="/">Back to Home</ActionLink>
      </Page>
    </>
  );
}
