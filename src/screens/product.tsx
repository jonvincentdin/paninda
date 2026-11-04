import { useCallback, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { ActionLink, AppText, Page, styles } from '@/components/ui';
import {
  ConnectionGate,
  OfferingRow,
  Paging,
  Problem,
} from '@/components/discovery';
import { useAuth } from '@/lib/auth/provider';
import {
  getProduct,
  productIdentifiers,
  searchOfferings,
  type Client,
} from '@/lib/discovery/data';
import { useResource } from '@/lib/discovery/resource';
import { productCode, validId } from '@/lib/discovery/codes';

export function ProductScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { client, status } = useAuth();
  return (
    <Page
      title="Product details"
      description="Compare the listings provided by each store."
    >
      {status === 'loading' ? (
        <AppText>Connecting…</AppText>
      ) : !validId(id) ? (
        <AppText accessibilityRole="alert">
          This product link isn’t valid. Browse products to find it again.
        </AppText>
      ) : (
        <ConnectionGate>
          {client && <ProductContent key={id} client={client} id={id} />}
        </ConnectionGate>
      )}
      <ActionLink href="/" secondary>
        Back to browsing
      </ActionLink>
    </Page>
  );
}
function ProductContent({ client, id }: { client: Client; id: string }) {
  const [page, setPage] = useState(0);
  const load = useCallback(
    async (signal: AbortSignal) => {
      const [product, identifiers, offerings] = await Promise.all([
        getProduct(client, id, signal),
        productIdentifiers(client, id),
        searchOfferings(client, { productId: id, page }, signal),
      ]);
      return { product, identifiers, offerings };
    },
    [client, id, page],
  );
  const resource = useResource(`${id}:${page}`, load);
  if (resource.loading) return <AppText>Loading product…</AppText>;
  if (resource.error) return <Problem retry={resource.retry} />;
  if (!resource.data?.product)
    return (
      <AppText>
        This product isn’t available. It may no longer be published.
      </AppText>
    );
  const { product, identifiers, offerings } = resource.data;
  return (
    <>
      <View style={styles.section}>
        <AppText accessibilityRole="header" aria-level={2} variant="heading">
          {product.name}
        </AppText>
        <AppText>
          {product.unit} · {product.category}
        </AppText>
        {!!product.description && <AppText>{product.description}</AppText>}
        <AppText variant="label">Product identifiers</AppText>
        {identifiers.length ? (
          identifiers.map((item) => (
            <AppText key={item.barcode} selectable>
              {item.barcode}
            </AppText>
          ))
        ) : (
          <AppText>No barcode has been provided.</AppText>
        )}
        <AppText selectable>{productCode(id)}</AppText>
      </View>
      <View style={styles.section}>
        <AppText accessibilityRole="header" aria-level={2} variant="heading">
          Available store listings
        </AppText>
        {offerings.rows.length ? (
          offerings.rows.map((offering) => (
            <OfferingRow key={offering.shop_id} offering={offering} />
          ))
        ) : (
          <AppText>No stores currently list this product.</AppText>
        )}
        <Paging page={page} more={offerings.more} onPage={setPage} />
      </View>
    </>
  );
}
