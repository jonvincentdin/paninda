import { useCallback, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ActionLink, AppText, Page, styles } from '@/components/ui';
import {
  Button,
  ChoiceGroup,
  Field,
  SearchField,
} from '@/components/design-system/controls';
import {
  ConnectionGate,
  OfferingRow,
  Paging,
  Problem,
  StoreRow,
} from '@/components/discovery';
import { useAuth } from '@/lib/auth/provider';
import {
  categoryOptions,
  searchOfferings,
  searchShops,
  type Client,
} from '@/lib/discovery/data';
import { useResource } from '@/lib/discovery/resource';

export function DiscoveryScreen() {
  const { client } = useAuth();
  const params = useLocalSearchParams<{ q?: string }>();
  const initialQuery =
    typeof params.q === 'string' ? params.q.slice(0, 120) : '';
  return (
    <Page
      compact
      title="Everyday finds, close by."
      description="Explore stores and their products in your neighborhood."
    >
      <ConnectionGate>
        {client && (
          <DiscoveryResults
            key={initialQuery}
            client={client}
            initialQuery={initialQuery}
          />
        )}
      </ConnectionGate>
      <ActionLink href="/scan" secondary>
        Find a product by photo
      </ActionLink>
      <ActionLink href="/about" secondary>
        What’s in this preview
      </ActionLink>
    </Page>
  );
}
function DiscoveryResults({
  client,
  initialQuery,
}: {
  client: Client;
  initialQuery: string;
}) {
  const { width } = useWindowDimensions();
  const [showFilters, setShowFilters] = useState(false);
  const [mode, setMode] = useState<'shops' | 'products'>(
    initialQuery ? 'products' : 'shops',
  );
  const [query, setQuery] = useState(initialQuery);
  const [area, setArea] = useState('');
  const [category, setCategory] = useState('');
  const [available, setAvailable] = useState<'all' | 'available'>('all');
  const [applied, setApplied] = useState({ query: initialQuery, area: '' });
  const [page, setPage] = useState(0);
  const key = JSON.stringify({ mode, applied, category, available, page });
  const load = useCallback(
    async (signal: AbortSignal) =>
      mode === 'shops'
        ? {
            kind: 'shops' as const,
            ...(await searchShops(
              client,
              applied.query,
              applied.area,
              page,
              signal,
            )),
          }
        : {
            kind: 'products' as const,
            ...(await searchOfferings(
              client,
              {
                ...applied,
                category,
                availableOnly: available === 'available',
                page,
              },
              signal,
            )),
          },
    [client, mode, applied, category, available, page],
  );
  const resource = useResource(key, load);
  function search() {
    setApplied({ query, area });
    setPage(0);
  }
  function clear() {
    setQuery('');
    setArea('');
    setApplied({ query: '', area: '' });
    setCategory('');
    setAvailable('all');
    setPage(0);
  }
  return (
    <>
      <View style={styles.section}>
        <ChoiceGroup
          label="Browse"
          value={mode}
          options={[
            { value: 'shops', label: 'Stores' },
            { value: 'products', label: 'Products' },
          ]}
          onChange={(value) => {
            setMode(value);
            setPage(0);
          }}
        />
        <SearchField
          label={mode === 'shops' ? 'Search stores' : 'Search products'}
          placeholder={mode === 'shops' ? 'Store name' : 'Product name'}
          value={query}
          onChangeText={setQuery}
          maxLength={120}
          onSubmitEditing={search}
          containerStyle={{ maxWidth: '100%' }}
        />
        {showFilters && (
          <Field
            label="Area"
            hint="Search the area provided by the store."
            value={area}
            onChangeText={setArea}
            maxLength={120}
            onSubmitEditing={search}
          />
        )}
        {showFilters && mode === 'products' && (
          <>
            <ChoiceGroup
              label="Category"
              value={category}
              options={categoryOptions}
              onChange={(value) => {
                setCategory(value);
                setPage(0);
              }}
            />
            <ChoiceGroup
              label="Availability"
              value={available}
              options={[
                { value: 'all', label: 'All listings' },
                { value: 'available', label: 'Listed as available' },
              ]}
              onChange={(value) => {
                setAvailable(value);
                setPage(0);
              }}
            />
          </>
        )}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          <Button onPress={search}>Search</Button>
          <Button
            variant="secondary"
            onPress={() => setShowFilters(!showFilters)}
          >
            {showFilters ? 'Hide filters' : 'Show filters'}
          </Button>
          <Button variant="secondary" onPress={clear}>
            Clear filters
          </Button>
        </View>
      </View>
      {resource.loading ? (
        <AppText accessibilityLiveRegion="polite">
          Loading {mode === 'shops' ? 'stores' : 'products'}…
        </AppText>
      ) : resource.error ? (
        <Problem retry={resource.retry} />
      ) : (
        resource.data && (
          <View style={styles.section}>
            <AppText
              accessibilityRole="header"
              aria-level={2}
              variant="heading"
            >
              {mode === 'shops'
                ? 'Stores to explore'
                : 'Products from local stores'}
            </AppText>
            {resource.data.rows.length === 0 ? (
              <AppText>
                No matching {mode === 'shops' ? 'stores' : 'products'} yet. Try
                a different search or clear the filters.
              </AppText>
            ) : resource.data.kind === 'shops' ? (
              resource.data.rows.map((shop) => (
                <StoreRow key={shop.id} shop={shop} />
              ))
            ) : (
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  columnGap: '2%',
                  rowGap: 16,
                }}
              >
                {resource.data.rows.map((offering) => (
                  <View
                    key={`${offering.shop_id}:${offering.product_id}`}
                    style={{
                      width:
                        width >= 1000 ? '32%' : width >= 600 ? '49%' : '100%',
                    }}
                  >
                    <OfferingRow offering={offering} />
                  </View>
                ))}
              </View>
            )}
            <Paging page={page} more={resource.data.more} onPage={setPage} />
          </View>
        )
      )}
    </>
  );
}
