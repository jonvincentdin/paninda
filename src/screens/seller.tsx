import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActionLink, AppText, Page, styles } from '@/components/ui';
import { Button, Field } from '@/components/design-system/controls';
import { ConnectionGate, Paging, Problem } from '@/components/discovery';
import { useAuth } from '@/lib/auth/provider';
import { useResource } from '@/lib/discovery/resource';
import { validId } from '@/lib/discovery/codes';
import {
  sellerShop,
  sellerShops,
  type SellerShop,
  type SellerMembership,
} from '@/lib/seller/data';
import { SellerCommands, useSellerCommands } from '@/lib/seller/commands';
import type { Client } from '@/lib/discovery/data';
import { SellerInventory } from './seller-inventory';
import { SellerDetails, SellerHistory, SellerTeam } from './seller-management';

export function SellerScreen() {
  const { client, session } = useAuth();
  return (
    <Page
      title="Your store"
      description="Manage your shops, products and stock."
    >
      <ConnectionGate>
        {client && session ? (
          <SellerCommands
            key={session.user.id}
            client={client}
            userId={session.user.id}
          >
            <SellerContent client={client} userId={session.user.id} />
          </SellerCommands>
        ) : (
          <View style={styles.section}>
            <AppText>
              Sign in to create a shop or open a workspace you belong to.
            </AppText>
            <ActionLink href="/account">Sign in</ActionLink>
          </View>
        )}
      </ConnectionGate>
    </Page>
  );
}
function SellerContent({ client, userId }: { client: Client; userId: string }) {
  const params = useLocalSearchParams<{
    shop?: string;
    section?: string;
    product?: string;
  }>();
  const command = useSellerCommands();
  return (
    <>
      {command.pending && (
        <View style={styles.panel}>
          <AppText variant="heading">A change needs confirmation</AppText>
          <AppText>
            Retry the saved change before making another edit. It will not be
            counted twice.
          </AppText>
          <AppText variant="caption">
            {command.pending.action.replaceAll('_', ' ')}
          </AppText>
          <Button busy={command.busy} onPress={command.retry}>
            Retry pending change
          </Button>
        </View>
      )}
      {!!command.error && (
        <AppText accessibilityRole="alert">{command.error}</AppText>
      )}
      {!!command.message && (
        <AppText accessibilityLiveRegion="polite">{command.message}</AppText>
      )}
      {params.shop === undefined ? (
        <ShopList client={client} userId={userId} />
      ) : validId(params.shop) ? (
        <Workspace
          key={`${userId}:${params.shop}`}
          client={client}
          userId={userId}
          shopId={params.shop}
          section={params.section}
          product={params.product}
        />
      ) : (
        <AppText accessibilityRole="alert">
          This workspace link is invalid.
        </AppText>
      )}
    </>
  );
}
function ShopList({ client, userId }: { client: Client; userId: string }) {
  const [page, setPage] = useState(0),
    [creating, setCreating] = useState(false),
    [name, setName] = useState('');
  const command = useSellerCommands(),
    router = useRouter();
  const load = useCallback(
    (signal: AbortSignal) => sellerShops(client, userId, page, signal),
    [client, userId, page],
  );
  const resource = useResource(`${userId}:${page}:${command.version}`, load);
  async function create() {
    if (!name.trim()) return;
    const result = await command.run(null, 'create_shop', {
      name: name.trim(),
    });
    if (
      result &&
      typeof result === 'object' &&
      !Array.isArray(result) &&
      typeof result.shop_id === 'string'
    )
      router.replace({
        pathname: '/your-store',
        params: { shop: result.shop_id },
      });
  }
  return (
    <View style={styles.section}>
      <AppText variant="heading" accessibilityRole="header" aria-level={2}>
        Your shops
      </AppText>
      {resource.loading ? (
        <AppText>Loading your shops…</AppText>
      ) : resource.error ? (
        <Problem retry={resource.retry} />
      ) : (
        resource.data && (
          <>
            {resource.data.rows.length === 0 ? (
              <AppText>
                You do not belong to a shop yet. Create your first shop, or
                share your account ID with its owner.
              </AppText>
            ) : (
              resource.data.rows.map(
                (row) =>
                  row.shops && (
                    <View key={row.shops.id} style={styles.destination}>
                      <View style={styles.destinationCopy}>
                        <AppText variant="heading">{row.shops.name}</AppText>
                        <AppText style={styles.secondary}>
                          {row.role} ·{' '}
                          {row.shops.archived_at
                            ? 'Archived'
                            : row.shops.is_published
                              ? 'Published'
                              : 'Draft'}
                        </AppText>
                      </View>
                      <Button
                        disabled={command.blocked}
                        variant="secondary"
                        onPress={() =>
                          router.replace({
                            pathname: '/your-store',
                            params: { shop: row.shops!.id },
                          })
                        }
                      >
                        Open shop
                      </Button>
                    </View>
                  ),
              )
            )}
            <Paging page={page} more={resource.data.more} onPage={setPage} />
          </>
        )
      )}
      {creating ? (
        <View style={styles.section}>
          <Field
            label="Shop name"
            value={name}
            onChangeText={setName}
            maxLength={120}
            disabled={command.blocked}
          />
          <AppText variant="caption">
            New shops start as drafts. You will be their owner.
          </AppText>
          <View style={styles.row}>
            <Button
              disabled={command.blocked || !name.trim()}
              onPress={() => void create()}
            >
              Create shop
            </Button>
            <Button
              variant="secondary"
              disabled={command.blocked}
              onPress={() => setCreating(false)}
            >
              Cancel
            </Button>
          </View>
        </View>
      ) : (
        <Button disabled={command.blocked} onPress={() => setCreating(true)}>
          Create a shop
        </Button>
      )}
      <AppText variant="caption">Your account ID</AppText>
      <AppText selectable>{userId}</AppText>
    </View>
  );
}
function Workspace({
  client,
  userId,
  shopId,
  section,
  product,
}: {
  client: Client;
  userId: string;
  shopId: string;
  section?: string;
  product?: string;
}) {
  const command = useSellerCommands(),
    router = useRouter();
  const load = useCallback(
    (signal: AbortSignal) => sellerShop(client, userId, shopId, signal),
    [client, userId, shopId],
  );
  const resource = useResource(`${userId}:${shopId}:${command.version}`, load);
  if (resource.loading) return <AppText>Loading workspace…</AppText>;
  if (resource.error) return <Problem retry={resource.retry} />;
  if (!resource.data?.shops)
    return (
      <View style={styles.section}>
        <AppText>
          This shop is unavailable or your membership has changed.
        </AppText>
        <ActionLink href="/your-store">Choose a shop</ActionLink>
      </View>
    );
  const membership = resource.data,
    shop = membership.shops as SellerShop;
  const tab = ['details', 'team', 'history'].includes(section ?? '')
    ? section!
    : 'inventory';
  function navigate(next: string) {
    router.replace({
      pathname: '/your-store',
      params: { shop: shopId, section: next },
    });
  }
  return (
    <View style={styles.section}>
      <View style={styles.row}>
        <View style={styles.mainColumn}>
          <AppText variant="heading" accessibilityRole="header" aria-level={2}>
            {shop.name}
          </AppText>
          <AppText style={styles.secondary}>
            {membership.role} ·{' '}
            {shop.archived_at
              ? 'Archived'
              : shop.is_published
                ? 'Published'
                : 'Draft shop'}
          </AppText>
        </View>
        <Button
          variant="secondary"
          disabled={command.blocked}
          onPress={() => router.replace('/your-store')}
        >
          Switch shop
        </Button>
        <Button
          variant="secondary"
          disabled={command.blocked}
          onPress={resource.retry}
        >
          Refresh workspace
        </Button>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {(['inventory', 'details', 'team', 'history'] as const)
          .filter((key) => key !== 'team' || membership.role !== 'staff')
          .map((key) => (
            <Button
              key={key}
              variant={tab === key ? 'primary' : 'secondary'}
              disabled={command.blocked}
              onPress={() => navigate(key)}
            >
              {key === 'inventory'
                ? 'Inventory'
                : key === 'details'
                  ? 'Shop details'
                  : key === 'team'
                    ? 'Team'
                    : 'History'}
            </Button>
          ))}
      </View>
      {shop.archived_at ? (
        <View style={styles.section}>
          <AppText>
            Archived shops are hidden from customers. History remains available.
          </AppText>
          {membership.role === 'owner' && (
            <Button
              disabled={command.blocked}
              onPress={() => void command.run(shop.id, 'restore_shop', {})}
            >
              Restore as draft
            </Button>
          )}
          {tab === 'history' && (
            <SellerHistory client={client} shopId={shop.id} />
          )}
        </View>
      ) : (
        <WorkspaceSection
          client={client}
          userId={userId}
          shop={shop}
          membership={membership}
          tab={tab}
          product={product}
        />
      )}
    </View>
  );
}
function WorkspaceSection({
  client,
  userId,
  shop,
  membership,
  tab,
  product,
}: {
  client: Client;
  userId: string;
  shop: SellerShop;
  membership: SellerMembership;
  tab: string;
  product?: string;
}) {
  if (tab === 'details')
    return <SellerDetails shop={shop} role={membership.role} />;
  if (tab === 'team')
    return membership.role === 'staff' ? (
      <AppText>Only owners and managers can view the team.</AppText>
    ) : (
      <SellerTeam
        client={client}
        shop={shop}
        role={membership.role}
        userId={userId}
      />
    );
  if (tab === 'history')
    return <SellerHistory client={client} shopId={shop.id} />;
  return (
    <SellerInventory
      client={client}
      shop={shop}
      role={membership.role}
      productId={product}
    />
  );
}
