import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  ActionLink,
  AppText,
  Brand,
  Page,
  styles as shared,
} from '@/components/ui';
import {
  Button,
  ChoiceGroup,
  Field,
  QuantityControl,
  SearchField,
} from '@/components/design-system/controls';
import {
  Badge,
  EmptyState,
  ErrorState,
  LoadingState,
  SyncNotice,
} from '@/components/design-system/feedback';
import {
  formatPrice,
  InventoryIndicator,
  Price,
  ProductRow,
  ProductTile,
  ReceiptLine,
  ReservationStatus,
  ShopIdentity,
} from '@/components/design-system/commerce';
import { ConfirmationDialog } from '@/components/design-system/confirmation-dialog';
import { colors, spacing } from '@/theme/tokens';

const products = [
  {
    name: 'Sample rice',
    unit: '1 kg bag · fictional example',
    priceCents: 5600,
  },
  {
    name: 'Sample coffee',
    unit: '1 sachet · fictional example',
    priceCents: 1200,
  },
] as const;
const sections = [
  { value: 'controls', label: 'Controls' },
  { value: 'products', label: 'Product displays' },
  { value: 'feedback', label: 'Feedback' },
  { value: 'brand', label: 'Brand' },
] as const;
type Section = (typeof sections)[number]['value'];
const palette = [
  { name: 'Charcoal', color: colors.strong, ink: colors.white },
  { name: 'Action ink', color: colors.action, ink: colors.white },
  { name: 'White canvas', color: colors.canvas, ink: colors.ink },
  { name: 'Warning', color: colors.warningSurface, ink: colors.ink },
  { name: 'Success', color: colors.successSurface, ink: colors.ink },
  { name: 'Soft neutral', color: colors.subtle, ink: colors.ink },
];

export function DesignSystemPreview() {
  const [section, setSection] = useState<Section>('controls');
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [query, setQuery] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [listState, setListState] = useState<'ready' | 'loading' | 'error'>(
    'ready',
  );
  const [dialog, setDialog] = useState(false);
  const [notice, setNotice] = useState('');
  const filtered = products.filter((product) =>
    product.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const reset = () => {
    setName('');
    setSubmitted(false);
    setQuery('');
    setQuantity(1);
    setListState('ready');
    setDialog(false);
    setNotice('Preview reset. No saved data was changed.');
  };
  return (
    <Page
      title="Component preview"
      description="Try Paninda’s shared controls and visual states. These examples are fictional and stay on this screen."
    >
      <ActionLink href="/settings" secondary>
        Back to Settings
      </ActionLink>
      <ChoiceGroup
        label="Preview section"
        value={section}
        options={sections}
        onChange={setSection}
      />
      {notice ? (
        <View accessibilityLiveRegion="polite">
          <AppText>{notice}</AppText>
        </View>
      ) : null}
      {section === 'controls' && (
        <View style={styles.section}>
          <AppText variant="heading" accessibilityRole="header" aria-level={2}>
            Everyday controls
          </AppText>
          <AppText>
            Buttons expose loading and disabled states. Inputs keep their labels
            and show actionable validation.
          </AppText>
          <View style={styles.wrap}>
            <Button
              onPress={() =>
                setNotice('Primary action activated in this preview.')
              }
            >
              Primary action
            </Button>
            <Button
              variant="secondary"
              onPress={() =>
                setNotice('Secondary action activated in this preview.')
              }
            >
              Secondary action
            </Button>
            <Button disabled onPress={() => {}}>
              Unavailable
            </Button>
            <Button busy onPress={() => {}}>
              Working
            </Button>
          </View>
          <Field
            label="Sample store name"
            placeholder="Enter a sample name"
            value={name}
            onChangeText={(value) => {
              setName(value);
              setSubmitted(false);
            }}
            hint="For this preview only; nothing is saved."
            error={
              submitted && !name.trim()
                ? 'Enter a name to try the preview action.'
                : undefined
            }
          />
          <Button
            onPress={() => {
              setSubmitted(true);
              if (name.trim())
                setNotice('Sample name accepted for this preview only.');
            }}
          >
            Check sample name
          </Button>
          <Field
            label="Unavailable field"
            value="Available in a later milestone"
            disabled
          />
          <View style={styles.section}>
            <AppText
              variant="heading"
              accessibilityRole="header"
              aria-level={2}
            >
              Quantity and confirmation
            </AppText>
            <AppText>
              Sample rice costs {formatPrice(products[0].priceCents)} per bag.
              Try quantities from 1 to 5; this is a display example, not a
              reservation.
            </AppText>
            <QuantityControl
              value={quantity}
              min={1}
              max={5}
              onChange={setQuantity}
              label="Sample quantity"
            />
            <View style={styles.wrap}>
              <AppText>Sample total</AppText>
              <Price cents={quantity * products[0].priceCents} />
            </View>
            <Button variant="secondary" onPress={() => setDialog(true)}>
              Reset preview
            </Button>
          </View>
        </View>
      )}
      {section === 'products' && (
        <View style={styles.section}>
          <ShopIdentity
            name="Sample neighborhood store"
            description="Fictional shop identity for component review."
          />
          <SearchField
            label="Search sample products"
            value={query}
            onChangeText={setQuery}
          />
          <ChoiceGroup
            label="Sample list state"
            value={listState}
            onChange={setListState}
            options={[
              { value: 'ready', label: 'Ready' },
              { value: 'loading', label: 'Loading' },
              { value: 'error', label: 'Error' },
            ]}
          />
          {listState === 'loading' ? (
            <LoadingState label="Loading sample products…" />
          ) : listState === 'error' ? (
            <ErrorState
              description="This is a simulated failure. Try again to restore the sample list."
              onRetry={() => setListState('ready')}
            />
          ) : filtered.length ? (
            <View>
              {filtered.map((product) => (
                <ProductRow key={product.name} product={product} />
              ))}
            </View>
          ) : (
            <EmptyState
              title="No sample products match"
              description="Try “rice” or clear your search to see both examples."
              action={{ label: 'Clear search', onPress: () => setQuery('') }}
            />
          )}
          <AppText variant="heading" accessibilityRole="header" aria-level={2}>
            Product tile and availability
          </AppText>
          <View style={styles.wrap}>
            {products.map((product) => (
              <ProductTile key={product.name} product={product} />
            ))}
          </View>
          <View style={styles.wrap}>
            <InventoryIndicator available={5} />
            <InventoryIndicator available={0} />
            <InventoryIndicator available={null} />
          </View>
          <AppText variant="heading" accessibilityRole="header" aria-level={2}>
            Receipt line example
          </AppText>
          <AppText>
            This fictional line follows the sample quantity from Controls. It is
            not a receipt or completed sale.
          </AppText>
          <ReceiptLine
            name={products[0].name}
            quantity={quantity}
            unitPriceCents={products[0].priceCents}
          />
        </View>
      )}
      {section === 'feedback' && (
        <View style={styles.section}>
          <AppText variant="heading" accessibilityRole="header" aria-level={2}>
            States with a clear next step
          </AppText>
          <LoadingState label="Loading example…" />
          <EmptyState
            title="No saved stores in this example"
            description="An empty-state component can explain what to do next without inventing results."
            action={{
              label: 'View product examples',
              onPress: () => setSection('products'),
            }}
          />
          <ErrorState
            title="Example connection error"
            description="No network request failed. This preview shows the recovery treatment."
            onRetry={() =>
              setNotice('Recovery action activated in this preview.')
            }
          />
          <AppText variant="heading" accessibilityRole="header" aria-level={2}>
            Status labels
          </AppText>
          <View style={styles.wrap}>
            <Badge label="Information" tone="info" />
            <Badge label="Success" tone="success" />
            <Badge label="Needs attention" tone="warning" />
            <Badge label="Error" tone="danger" />
          </View>
          <ReservationStatus
            label="Sample reservation · awaiting confirmation"
            tone="warning"
          />
          <AppText>
            Connection and sync examples below do not report this device’s
            current network state.
          </AppText>
          <SyncNotice state="offline" />
          <SyncNotice state="pending" />
          <SyncNotice state="synced" />
        </View>
      )}
      {section === 'brand' && (
        <View style={styles.section}>
          <Brand />
          <AppText variant="heading" accessibilityRole="header" aria-level={2}>
            Bright marketplace
          </AppText>
          <AppText>
            Manrope gives headings their shape. Inter keeps everyday controls
            and reading clear. The original storefront P is shared across the
            app icon, splash and navigation.
          </AppText>
          <View style={styles.wrap}>
            {palette.map((swatch) => (
              <View
                key={swatch.name}
                style={[styles.swatch, { backgroundColor: swatch.color }]}
              >
                <AppText variant="label" style={{ color: swatch.ink }}>
                  {swatch.name}
                </AppText>
                <AppText variant="caption" style={{ color: swatch.ink }}>
                  {swatch.color}
                </AppText>
              </View>
            ))}
          </View>
          <AppText variant="title">Neighborhood headlines</AppText>
          <AppText variant="heading">Section headings</AppText>
          <AppText>
            Body text stays readable on phones and is limited to a comfortable
            line length on larger screens.
          </AppText>
          <AppText variant="caption" style={shared.secondary}>
            Supporting details remain legible at 13px, with platform text
            scaling enabled.
          </AppText>
        </View>
      )}
      <ConfirmationDialog
        visible={dialog}
        title="Reset this preview?"
        description="Your sample name, search and quantity will return to their defaults. No account or saved data is affected."
        confirmLabel="Reset sample values"
        onCancel={() => setDialog(false)}
        onConfirm={reset}
        destructive
      />
    </Page>
  );
}
const styles = StyleSheet.create({
  section: { gap: spacing.lg },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    alignItems: 'center',
  },
  swatch: {
    minWidth: 200,
    flexGrow: 1,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
  },
});
