import { useCallback, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { ActionLink, AppText, Page, styles } from '@/components/ui';
import { Button, SearchField } from '@/components/design-system/controls';
import {
  ConnectionGate,
  OfferingRow,
  Paging,
  Problem,
  SaveStore,
} from '@/components/discovery';
import { useAuth } from '@/lib/auth/provider';
import { getShop, searchOfferings, type Client } from '@/lib/discovery/data';
import { useResource } from '@/lib/discovery/resource';
import { shopCode, validId } from '@/lib/discovery/codes';

export function StoreScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { client, status } = useAuth();
  return (
    <Page
      title="Store"
      description="Products, prices and details from this store."
    >
      {status === 'loading' ? (
        <AppText>Connecting…</AppText>
      ) : !validId(id) ? (
        <AppText accessibilityRole="alert">
          This store link isn’t valid. Browse stores to find it again.
        </AppText>
      ) : (
        <ConnectionGate>
          {client && <StoreContent key={id} client={client} id={id} />}
        </ConnectionGate>
      )}
      <ActionLink href="/" secondary>
        Browse stores
      </ActionLink>
    </Page>
  );
}
function StoreContent({ client, id }: { client: Client; id: string }) {
  const load = useCallback(
    (signal: AbortSignal) => getShop(client, id, signal),
    [client, id],
  );
  const resource = useResource(id, load);
  if (resource.loading) return <AppText>Loading store…</AppText>;
  if (resource.error) return <Problem retry={resource.retry} />;
  if (!resource.data)
    return (
      <AppText>
        This store isn’t available. It may no longer be published.
      </AppText>
    );
  const shop = resource.data;
  return (
    <>
      <View style={styles.section}>
        <AppText accessibilityRole="header" aria-level={2} variant="heading">
          {shop.name}
        </AppText>
        {!!shop.description && <AppText>{shop.description}</AppText>}
        <AppText>{shop.area || 'Location not provided'}</AppText>
        <AppText>
          {shop.business_hours
            ? `Business hours: ${shop.business_hours}`
            : 'Business hours not provided'}
        </AppText>
        <SaveStore shopId={id} />
      </View>
      <StoreProducts client={client} id={id} />
      <View style={styles.section}>
        <AppText variant="label">Store code</AppText>
        <AppText selectable>{shopCode(id)}</AppText>
        <AppText variant="caption" style={styles.secondary}>
          Copy this code to open the store from Scan or enter a code. It does
          not confirm payment.
        </AppText>
      </View>
    </>
  );
}
function StoreProducts({ client, id }: { client: Client; id: string }) {
  const [query, setQuery] = useState('');
  const [applied, setApplied] = useState('');
  const [page, setPage] = useState(0);
  const load = useCallback(
    (signal: AbortSignal) =>
      searchOfferings(client, { shopId: id, query: applied, page }, signal),
    [client, id, applied, page],
  );
  const resource = useResource(`${id}:${applied}:${page}`, load);
  function search() {
    setApplied(query);
    setPage(0);
  }
  return (
    <View style={styles.section}>
      <SearchField
        label="Search this store"
        value={query}
        onChangeText={setQuery}
        maxLength={120}
        onSubmitEditing={search}
      />
      <Button onPress={search}>Search this store</Button>
      {resource.loading ? (
        <AppText>Loading products…</AppText>
      ) : resource.error ? (
        <Problem retry={resource.retry} />
      ) : (
        resource.data && (
          <>
            {resource.data.rows.length ? (
              resource.data.rows.map((offering) => (
                <OfferingRow key={offering.product_id} offering={offering} />
              ))
            ) : (
              <AppText>No matching products are listed here yet.</AppText>
            )}
            <Paging page={page} more={resource.data.more} onPage={setPage} />
          </>
        )
      )}
    </View>
  );
}
