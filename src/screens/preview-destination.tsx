import { View } from 'react-native';
import { ActionLink, AppText, Page, styles } from '@/components/ui';

export function PreviewDestination({ seller = false }: { seller?: boolean }) {
  return (
    <Page
      title={seller ? 'Your store' : 'Saved Stores'}
      description={
        seller
          ? 'A workspace for the people behind the counter.'
          : 'Keep familiar stores within reach.'
      }
    >
      <View style={[styles.panel, styles.notice]}>
        <AppText accessibilityRole="header" aria-level={2} variant="heading">
          {seller
            ? 'The seller workspace is in preparation'
            : 'Your favorites will have a home here'}
        </AppText>
        <AppText>
          {seller
            ? 'Shop setup, staff access and inventory will arrive in a later build. No shop or seller account has been created in this preview.'
            : 'Saving stores will be available after accounts and store discovery are connected. This preview does not load or save a personal store list.'}
        </AppText>
        <ActionLink href="/">Back to Home</ActionLink>
      </View>
      <View style={styles.section}>
        <AppText accessibilityRole="header" aria-level={2} variant="heading">
          {seller
            ? 'Planned for your working day'
            : 'Planned for everyday visits'}
        </AppText>
        <AppText>
          {seller
            ? 'Manage your own shop’s products, availability and team access. Sales and reservations will follow once the data and permissions are ready.'
            : 'Return to stores you know, check their products and plan your next visit. Saving a store will belong to your signed-in account.'}
        </AppText>
        <ActionLink href="/about" secondary>
          About this preview
        </ActionLink>
      </View>
    </Page>
  );
}
