import { Image, StyleSheet, View } from 'react-native';
import { AppText, Icon } from '@/components/ui';
import { Badge, type Tone } from './feedback';
import { colors, radii, spacing } from '@/theme/tokens';

export function formatPrice(cents: number) {
  return Number.isSafeInteger(cents) && cents >= 0
    ? new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
      }).format(cents / 100)
    : 'Price unavailable';
}
export function Price({ cents }: { cents: number }) {
  return (
    <AppText variant="label" style={styles.numeric}>
      {formatPrice(cents)}
    </AppText>
  );
}
export function ShopIdentity({
  name,
  description,
}: {
  name: string;
  description?: string;
}) {
  return (
    <View style={styles.row}>
      <Icon name="store" size={28} />
      <View style={styles.copy}>
        <AppText variant="heading">{name}</AppText>
        {description && (
          <AppText style={styles.secondary}>{description}</AppText>
        )}
      </View>
    </View>
  );
}
export function InventoryIndicator({
  available,
  verified = false,
}: {
  available: number | null;
  verified?: boolean;
}) {
  const valid =
    available !== null && Number.isSafeInteger(available) && available >= 0;
  const label = !valid
    ? 'Availability unavailable'
    : `${available === 0 ? 'Out of stock' : `${available} available`}${verified ? '' : ' · not verified'}`;
  return (
    <Badge
      label={label}
      tone={!valid ? 'neutral' : available === 0 ? 'warning' : 'info'}
    />
  );
}
// Display supplied labels only. Reservation transitions belong to the later backend milestone.
export function ReservationStatus({
  label,
  tone = 'info',
}: {
  label: string;
  tone?: Tone;
}) {
  return <Badge label={label} tone={tone} />;
}
export type ProductDisplay = {
  name: string;
  unit: string;
  priceCents: number;
  imageUri?: string;
};
export function ProductRow({ product }: { product: ProductDisplay }) {
  return (
    <View style={styles.productRow}>
      <View style={styles.copy}>
        <AppText variant="label">{product.name}</AppText>
        <AppText variant="caption" style={styles.secondary}>
          {product.unit}
        </AppText>
      </View>
      <Price cents={product.priceCents} />
    </View>
  );
}
export function ProductTile({ product }: { product: ProductDisplay }) {
  return (
    <View style={styles.tile}>
      {product.imageUri ? (
        <Image
          source={{ uri: product.imageUri }}
          accessibilityLabel={product.name}
          style={styles.image}
          resizeMode="contain"
        />
      ) : (
        <AppText variant="caption" style={styles.secondary}>
          Product photo unavailable
        </AppText>
      )}
      <AppText variant="heading">{product.name}</AppText>
      <AppText variant="caption" style={styles.secondary}>
        {product.unit}
      </AppText>
      <Price cents={product.priceCents} />
    </View>
  );
}
export function ReceiptLine({
  name,
  quantity,
  unitPriceCents,
}: {
  name: string;
  quantity: number;
  unitPriceCents: number;
}) {
  const total =
    Number.isSafeInteger(quantity) &&
    quantity >= 0 &&
    Number.isSafeInteger(unitPriceCents) &&
    unitPriceCents >= 0
      ? quantity * unitPriceCents
      : NaN;
  return (
    <View style={styles.productRow}>
      <View style={styles.copy}>
        <AppText>{name}</AppText>
        <AppText variant="caption" style={styles.secondary}>
          {Number.isSafeInteger(quantity) && quantity >= 0 ? quantity : '—'} ×{' '}
          {formatPrice(unitPriceCents)}
        </AppText>
      </View>
      <Price cents={total} />
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  copy: { flex: 1, minWidth: 0, gap: spacing.xs },
  productRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  secondary: { color: colors.secondary },
  numeric: { fontVariant: ['tabular-nums'] },
  tile: {
    flex: 1,
    minWidth: 220,
    maxWidth: 400,
    padding: spacing.lg,
    gap: spacing.sm,
    backgroundColor: colors.white,
    borderRadius: radii.surface,
  },
  image: { width: '100%', height: 160 },
});
