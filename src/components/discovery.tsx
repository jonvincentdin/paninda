import { useCallback, useRef, useState, type PropsWithChildren } from 'react';
import { View } from 'react-native';
import { ActionLink, AppText, styles } from '@/components/ui';
import { Button } from '@/components/design-system/controls';
import { Price } from '@/components/design-system/commerce';
import { useAuth } from '@/lib/auth/provider';
import { useResource } from '@/lib/discovery/resource';
import {
  isStoreSaved,
  setStoreSaved,
  type Offering,
  type Shop,
  type Client,
} from '@/lib/discovery/data';

export function ConnectionGate({ children }: PropsWithChildren) {
  const { status, retry } = useAuth();
  if (status === 'loading')
    return <AppText accessibilityLiveRegion="polite">Connecting…</AppText>;
  if (status === 'error')
    return (
      <Problem retry={retry} message="The connection couldn’t be restored." />
    );
  if (status === 'unconfigured')
    return (
      <View style={styles.section}>
        <AppText>Live store browsing isn’t configured for this build.</AppText>
        <ActionLink href="/settings" secondary>
          Review connection setup
        </ActionLink>
      </View>
    );
  return children;
}
export function Problem({
  retry,
  message = 'We couldn’t load this information. Check your connection and try again.',
}: {
  retry: () => void;
  message?: string;
}) {
  return (
    <View style={styles.section}>
      <AppText accessibilityRole="alert">{message}</AppText>
      <Button onPress={retry} variant="secondary">
        Try again
      </Button>
    </View>
  );
}
export function Paging({
  page,
  more,
  onPage,
}: {
  page: number;
  more: boolean;
  onPage: (page: number) => void;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 16,
        alignItems: 'center',
      }}
    >
      {page > 0 && (
        <Button variant="secondary" onPress={() => onPage(page - 1)}>
          Previous page
        </Button>
      )}
      <AppText variant="caption">Page {page + 1}</AppText>
      {more && (
        <Button variant="secondary" onPress={() => onPage(page + 1)}>
          Next page
        </Button>
      )}
    </View>
  );
}
export function StoreRow({
  shop,
}: {
  shop: Pick<Shop, 'id' | 'name' | 'area'>;
}) {
  return (
    <View style={styles.panel}>
      <AppText variant="heading">{shop.name}</AppText>
      <AppText style={styles.secondary}>
        {shop.area || 'Location not provided'}
      </AppText>
      <ActionLink
        href={{ pathname: '/shop', params: { id: shop.id } }}
        secondary
      >
        View store
      </ActionLink>
    </View>
  );
}
export function OfferingRow({ offering }: { offering: Offering }) {
  return (
    <View style={styles.panel}>
      <AppText variant="heading">{offering.products.name}</AppText>
      <AppText>
        {offering.products.unit} · {offering.shops.name}
      </AppText>
      <Price cents={offering.price_centavos} />
      <AppText variant="caption" style={styles.secondary}>
        {offering.availability === 'available'
          ? 'Listed as available'
          : offering.availability === 'unavailable'
            ? 'Currently unavailable'
            : 'Availability not provided'}{' '}
        · Confirm with the store
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        <ActionLink
          href={{ pathname: '/product', params: { id: offering.product_id } }}
          secondary
        >
          Product details
        </ActionLink>
        <ActionLink
          href={{ pathname: '/shop', params: { id: offering.shop_id } }}
          secondary
        >
          View store
        </ActionLink>
      </View>
    </View>
  );
}
export function SaveStore({ shopId }: { shopId: string }) {
  const { session, client } = useAuth();
  if (!session || !client)
    return (
      <ActionLink href="/account" secondary>
        Sign in to save this store
      </ActionLink>
    );
  return (
    <SignedInSave
      key={`${session.user.id}:${shopId}`}
      client={client}
      userId={session.user.id}
      shopId={shopId}
    />
  );
}
function SignedInSave({
  client,
  userId,
  shopId,
}: {
  client: Client;
  userId: string;
  shopId: string;
}) {
  const load = useCallback(
    () => isStoreSaved(client, userId, shopId),
    [client, userId, shopId],
  );
  const resource = useResource(`${userId}:${shopId}`, load);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const pending = useRef(false);
  async function toggle() {
    if (pending.current || resource.data === undefined) return;
    pending.current = true;
    setBusy(true);
    setError(false);
    try {
      await setStoreSaved(client, userId, shopId, !resource.data);
      resource.retry();
    } catch {
      setError(true);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <View style={styles.section}>
      {resource.loading ? (
        <AppText>Checking Saved Stores…</AppText>
      ) : resource.error ? (
        <Problem
          retry={resource.retry}
          message="Your saved-store status couldn’t load."
        />
      ) : (
        <Button
          busy={busy}
          onPress={() => {
            void toggle();
          }}
        >
          {resource.data ? 'Remove from Saved Stores' : 'Save store'}
        </Button>
      )}
      {error && (
        <AppText accessibilityRole="alert">
          Your change wasn’t saved. Check your connection and try again.
        </AppText>
      )}
      {resource.data === true && (
        <AppText accessibilityLiveRegion="polite">
          This store is in Saved Stores.
        </AppText>
      )}
    </View>
  );
}
