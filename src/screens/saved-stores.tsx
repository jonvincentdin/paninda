import { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';
import { ActionLink, AppText, Page, styles } from '@/components/ui';
import { Button } from '@/components/design-system/controls';
import {
  ConnectionGate,
  Paging,
  Problem,
  StoreRow,
} from '@/components/discovery';
import { useAuth } from '@/lib/auth/provider';
import { savedStores, setStoreSaved, type Client } from '@/lib/discovery/data';
import { useResource } from '@/lib/discovery/resource';

export function SavedStoresScreen() {
  const { client, session } = useAuth();
  return (
    <Page title="Saved Stores" description="Keep familiar stores within reach.">
      <ConnectionGate>
        {!session ? (
          <View style={styles.section}>
            <AppText>Sign in to keep a personal list of stores.</AppText>
            <ActionLink href="/account">Sign in</ActionLink>
          </View>
        ) : (
          client && (
            <SavedContent
              key={session.user.id}
              client={client}
              userId={session.user.id}
            />
          )
        )}
      </ConnectionGate>
      <ActionLink href="/" secondary>
        Browse stores
      </ActionLink>
    </Page>
  );
}
function SavedContent({ client, userId }: { client: Client; userId: string }) {
  const [page, setPage] = useState(0);
  const load = useCallback(
    (signal: AbortSignal) => savedStores(client, userId, page, signal),
    [client, userId, page],
  );
  const resource = useResource(`${userId}:${page}`, load);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const pending = useRef(false);
  async function remove(id: string) {
    if (pending.current) return;
    pending.current = true;
    setBusy(id);
    setError(false);
    try {
      await setStoreSaved(client, userId, id, false);
      if (resource.data?.rows.length === 1 && page > 0) setPage(page - 1);
      else resource.retry();
    } catch {
      setError(true);
    } finally {
      pending.current = false;
      setBusy(null);
    }
  }
  return (
    <View style={styles.section}>
      {resource.loading ? (
        <AppText>Loading Saved Stores…</AppText>
      ) : resource.error ? (
        <Problem retry={resource.retry} />
      ) : (
        resource.data && (
          <>
            {resource.data.rows.length === 0 ? (
              <AppText>
                No Saved Stores yet. Browse stores and save one to find it here.
              </AppText>
            ) : (
              resource.data.rows.map((row) => (
                <View key={row.shop_id} style={styles.section}>
                  {row.shops?.is_published && !row.shops.archived_at ? (
                    <StoreRow shop={row.shops} />
                  ) : (
                    <AppText>This saved store is no longer available.</AppText>
                  )}
                  <Button
                    variant="secondary"
                    busy={busy === row.shop_id}
                    disabled={busy !== null}
                    accessibilityLabel={`Remove ${row.shops?.is_published ? row.shops.name : 'unavailable store'} from Saved Stores`}
                    onPress={() => {
                      void remove(row.shop_id);
                    }}
                  >
                    Remove store
                  </Button>
                </View>
              ))
            )}
            <Paging page={page} more={resource.data.more} onPage={setPage} />
          </>
        )
      )}
      {error && (
        <AppText accessibilityRole="alert">
          The store wasn’t removed. Check your connection and try again.
        </AppText>
      )}
    </View>
  );
}
