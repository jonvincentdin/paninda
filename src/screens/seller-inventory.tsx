import { useCallback, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText, styles } from '@/components/ui';
import {
  Button,
  ChoiceGroup,
  Field,
  SearchField,
} from '@/components/design-system/controls';
import { Price } from '@/components/design-system/commerce';
import { Paging, Problem } from '@/components/discovery';
import { useResource } from '@/lib/discovery/resource';
import { categoryOptions, type Client } from '@/lib/discovery/data';
import { validId } from '@/lib/discovery/codes';
import {
  inventory,
  movements,
  type InventoryItem,
  type SellerShop,
} from '@/lib/seller/data';
import { useSellerCommands } from '@/lib/seller/commands';
import { parseAdjustment, parsePrice } from '@/lib/seller/validation';
import { ProductScan } from '@/components/product-scan';
import { ProductPhotos } from '@/components/product-photos';

const availabilityOptions = [
  { value: 'unknown', label: 'Not specified' },
  { value: 'available', label: 'Available' },
  { value: 'unavailable', label: 'Unavailable' },
] as const;
const publication = [
  { value: 'false', label: 'Draft' },
  { value: 'true', label: 'Published' },
];
export function SellerInventory({
  client,
  shop,
  role,
  productId,
}: {
  client: Client;
  shop: SellerShop;
  role: string;
  productId?: string;
}) {
  const command = useSellerCommands(),
    router = useRouter();
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState(''),
    [search, setSearch] = useState(''),
    [page, setPage] = useState(0);
  const load = useCallback(
    (signal: AbortSignal) =>
      inventory(
        client,
        shop.id,
        search,
        page,
        validId(productId) ? productId : undefined,
        signal,
      ),
    [client, shop.id, search, page, productId],
  );
  const resource = useResource(
    `${shop.id}:${search}:${page}:${productId}:${command.version}`,
    load,
  );
  function open(product?: string) {
    router.replace({
      pathname: '/your-store',
      params: {
        shop: shop.id,
        section: 'inventory',
        ...(product ? { product } : {}),
      },
    });
  }
  if (productId === 'scan')
    return (
      <View style={styles.section}>
        <Button
          variant="secondary"
          disabled={command.blocked}
          onPress={() => open()}
        >
          Back to inventory
        </Button>
        <AppText variant="heading" accessibilityRole="header" aria-level={3}>
          Search inventory by photo
        </AppText>
        <AppText>
          Match an existing product by its reference photos, then search this
          shop’s inventory.
        </AppText>
        {!command.blocked && (
          <ProductScan
            shopId={shop.id}
            onResult={(title) => {
              setQuery(title);
              setSearch(title);
              setPage(0);
              open();
            }}
          />
        )}
        <Button
          variant="secondary"
          disabled={command.blocked}
          onPress={() => open()}
        >
          Search by typing
        </Button>
      </View>
    );
  if (productId === 'new' && role !== 'staff')
    return (
      <>
        <Button
          variant="secondary"
          disabled={command.blocked}
          onPress={() => open()}
        >
          Back to inventory
        </Button>
        <ProductForm shop={shop} />
      </>
    );
  if (productId && !validId(productId))
    return (
      <AppText accessibilityRole="alert">This product link is invalid.</AppText>
    );
  return (
    <View style={styles.section}>
      {productId ? (
        <Button
          variant="secondary"
          disabled={command.blocked}
          onPress={() => open()}
        >
          Back to inventory
        </Button>
      ) : (
        <>
          <AppText variant="heading" accessibilityRole="header" aria-level={3}>
            Inventory
          </AppText>
          <View style={styles.row}>
            <View style={{ flex: 1, minWidth: 200 }}>
              <SearchField
                label="Search inventory"
                value={query}
                onChangeText={setQuery}
                maxLength={120}
                onSubmitEditing={() => {
                  setSearch(query);
                  setPage(0);
                }}
              />
            </View>
            <Button
              disabled={command.blocked}
              onPress={() => {
                setSearch(query);
                setPage(0);
              }}
            >
              Search
            </Button>
            {role !== 'staff' && (
              <Button
                disabled={command.blocked}
                onPress={() => {
                  open('new');
                }}
              >
                Add product
              </Button>
            )}
            {
              <Button
                variant="secondary"
                disabled={command.blocked}
                onPress={() => {
                  open('scan');
                }}
              >
                Search by photo
              </Button>
            }
          </View>
          <AppText variant="caption">
            Stock is counted in whole sale units. Availability is set
            separately.
          </AppText>
        </>
      )}
      {resource.loading ? (
        <AppText>Loading inventory…</AppText>
      ) : resource.error ? (
        <Problem retry={resource.retry} />
      ) : (
        resource.data && (
          <>
            {resource.data.rows.length === 0 ? (
              <AppText>
                {productId
                  ? 'This product is unavailable in this shop.'
                  : 'No products match this view. Add a product or try another search.'}
              </AppText>
            ) : productId ? (
              <ProductEditor
                client={client}
                shop={shop}
                role={role}
                item={resource.data.rows[0]!}
              />
            ) : (
              resource.data.rows.map((item) => (
                <View
                  key={item.product_id}
                  style={[
                    styles.destination,
                    width < 600
                      ? { flexDirection: 'column', alignItems: 'stretch' }
                      : { flexWrap: 'wrap' },
                  ]}
                >
                  <View style={styles.destinationCopy}>
                    <AppText variant="heading">{item.products.name}</AppText>
                    <AppText style={styles.secondary}>
                      {item.products.unit} ·{' '}
                      {item.availability === 'available'
                        ? 'Available'
                        : item.availability === 'unavailable'
                          ? 'Unavailable'
                          : 'Availability not specified'}
                    </AppText>
                  </View>
                  <View style={{ gap: 6, alignItems: 'flex-end' }}>
                    <AppText style={{ fontVariant: ['tabular-nums'] }}>
                      {item.inventory_balances?.quantity ?? 'Not counted'} units
                    </AppText>
                    <Price cents={item.price_centavos} />
                  </View>
                  <Button
                    variant="secondary"
                    disabled={command.blocked}
                    onPress={() => open(item.product_id)}
                  >
                    Manage product
                  </Button>
                </View>
              ))
            )}
            {!productId && (
              <Paging page={page} more={resource.data.more} onPage={setPage} />
            )}
          </>
        )
      )}
    </View>
  );
}
export function ProductForm({
  shop,
  item,
}: {
  shop: SellerShop;
  item?: InventoryItem;
}) {
  const command = useSellerCommands();
  const [name, setName] = useState(item?.products.name ?? ''),
    [description, setDescription] = useState(item?.products.description ?? ''),
    [category, setCategory] = useState(item?.products.category ?? ''),
    [unit, setUnit] = useState(item?.products.unit ?? ''),
    [published, setPublished] = useState(
      String(item?.products.is_published ?? false),
    ),
    [price, setPrice] = useState(''),
    [error, setError] = useState('');
  async function save() {
    const cents = parsePrice(price);
    if (
      !name.trim() ||
      !unit.trim() ||
      !category ||
      (!item && cents === null)
    ) {
      setError(
        'Enter a product name, category, sale unit and a valid PHP price.',
      );
      return;
    }
    setError('');
    await command.run(shop.id, item ? 'update_product' : 'create_product', {
      name: name.trim(),
      description,
      category,
      unit: unit.trim(),
      is_published: published === 'true',
      ...(item
        ? { product_id: item.product_id, revision: item.products.revision }
        : { price_centavos: cents! }),
    });
  }
  return (
    <View style={styles.section}>
      <AppText variant="heading" accessibilityRole="header" aria-level={3}>
        {item ? 'Product identity' : 'Add a product'}
      </AppText>
      <AppText>
        Use the product title, brand and pack size so customers can recognize
        it.
      </AppText>
      <Field
        label="Product title"
        value={name}
        onChangeText={setName}
        maxLength={160}
        disabled={command.blocked}
      />
      <Field
        label="Description"
        value={description}
        onChangeText={setDescription}
        maxLength={2000}
        multiline
        disabled={command.blocked}
      />
      <ChoiceGroup
        label="Category"
        value={category}
        options={categoryOptions.filter((option) => option.value !== '')}
        onChange={setCategory}
        disabled={command.blocked}
      />
      <Field
        label="Sale unit"
        hint="For example: one 1 kg bag or one 330 ml bottle. Stock counts these units."
        value={unit}
        onChangeText={setUnit}
        maxLength={40}
        disabled={command.blocked}
      />
      <ChoiceGroup
        label="Catalog visibility"
        value={published}
        options={publication}
        onChange={setPublished}
        disabled={command.blocked}
      />
      {!item && (
        <Field
          label="Price (PHP)"
          value={price}
          onChangeText={setPrice}
          keyboardType="decimal-pad"
          maxLength={12}
          disabled={command.blocked}
        />
      )}
      {!!error && <AppText accessibilityRole="alert">{error}</AppText>}
      <Button disabled={command.blocked} onPress={() => void save()}>
        {item ? 'Save product identity' : 'Create product'}
      </Button>
      {!item && <AttachProduct shop={shop} />}
    </View>
  );
}
function AttachProduct({ shop }: { shop: SellerShop }) {
  const command = useSellerCommands();
  const [id, setId] = useState(''),
    [price, setPrice] = useState(''),
    [error, setError] = useState('');
  async function attach() {
    const cents = parsePrice(price);
    if (!validId(id.trim()) || cents === null) {
      setError('Enter a valid published product ID and PHP price.');
      return;
    }
    setError('');
    await command.run(shop.id, 'attach_product', {
      product_id: id.trim(),
      price_centavos: cents,
    });
  }
  return (
    <View style={styles.section}>
      <AppText variant="heading">Already in Paninda?</AppText>
      <AppText>
        Attach a published catalog product to keep its shared identity. Your
        shop sets its own price and stock.
      </AppText>
      <Field
        label="Existing product ID"
        value={id}
        onChangeText={setId}
        autoCapitalize="none"
        maxLength={36}
        disabled={command.blocked}
      />
      <Field
        label="Your shop price (PHP)"
        value={price}
        onChangeText={setPrice}
        keyboardType="decimal-pad"
        maxLength={12}
        disabled={command.blocked}
      />
      {!!error && <AppText accessibilityRole="alert">{error}</AppText>}
      <Button
        variant="secondary"
        disabled={command.blocked}
        onPress={() => void attach()}
      >
        Attach product
      </Button>
    </View>
  );
}
function ProductEditor({
  client,
  shop,
  role,
  item,
}: {
  client: Client;
  shop: SellerShop;
  role: string;
  item: InventoryItem;
}) {
  const [view, setView] = useState('stock');
  return (
    <View style={styles.section}>
      <AppText variant="heading" accessibilityRole="header" aria-level={3}>
        {item.products.name}
      </AppText>
      <AppText>
        {item.products.unit} ·{' '}
        {item.inventory_balances?.quantity ?? 'Not counted'} units recorded
      </AppText>
      <ChoiceGroup
        label="Product workspace"
        value={view}
        options={[
          { value: 'stock', label: 'Stock' },
          { value: 'listing', label: 'Listing' },
          ...(role !== 'staff' && item.products.catalog_shop_id === shop.id
            ? [
                { value: 'identity', label: 'Product identity' },
                { value: 'photos', label: 'Photos' },
              ]
            : []),
          { value: 'movements', label: 'Stock history' },
        ]}
        onChange={setView}
      />
      {view === 'stock' ? (
        <StockForm shop={shop} item={item} />
      ) : view === 'listing' ? (
        <ListingForm shop={shop} item={item} role={role} />
      ) : view === 'identity' ? (
        <ProductForm shop={shop} item={item} />
      ) : view === 'photos' &&
        role !== 'staff' &&
        item.products.catalog_shop_id === shop.id ? (
        <ProductPhotos client={client} productId={item.product_id} />
      ) : (
        <MovementHistory
          client={client}
          shopId={shop.id}
          productId={item.product_id}
        />
      )}
    </View>
  );
}
function StockForm({ shop, item }: { shop: SellerShop; item: InventoryItem }) {
  const command = useSellerCommands();
  const [amount, setAmount] = useState(''),
    [reason, setReason] = useState(''),
    [error, setError] = useState('');
  async function save() {
    const delta = parseAdjustment(amount);
    if (delta === null || !reason.trim()) {
      setError('Enter a nonzero whole-unit change and its reason.');
      return;
    }
    setError('');
    await command.run(shop.id, 'adjust_stock', {
      product_id: item.product_id,
      delta,
      reason: reason.trim(),
    });
  }
  return (
    <View style={styles.section}>
      <AppText variant="heading">Adjust stock</AppText>
      <AppText>
        Use a positive amount for deliveries or a negative amount for
        corrections and damaged stock. This does not record a sale.
      </AppText>
      <Field
        label="Stock change"
        value={amount}
        onChangeText={setAmount}
        hint="For example: 12 to add, or -2 to remove."
        keyboardType="numbers-and-punctuation"
        maxLength={12}
        disabled={command.blocked}
      />
      <Field
        label="Reason"
        value={reason}
        onChangeText={setReason}
        maxLength={300}
        disabled={command.blocked}
      />
      {!!error && <AppText accessibilityRole="alert">{error}</AppText>}
      <Button disabled={command.blocked} onPress={() => void save()}>
        Record stock change
      </Button>
    </View>
  );
}
function ListingForm({
  shop,
  item,
  role,
}: {
  shop: SellerShop;
  item: InventoryItem;
  role: string;
}) {
  const command = useSellerCommands();
  const [price, setPrice] = useState((item.price_centavos / 100).toFixed(2)),
    [availability, setAvailability] = useState(item.availability),
    [listed, setListed] = useState(String(item.is_listed)),
    [error, setError] = useState('');
  async function save() {
    const cents = parsePrice(price);
    if (cents === null) {
      setError(
        'Enter a valid nonnegative PHP price with at most two decimals.',
      );
      return;
    }
    setError('');
    await command.run(
      shop.id,
      role === 'staff' ? 'set_availability' : 'update_listing',
      {
        product_id: item.product_id,
        availability,
        revision: item.revision,
        ...(role === 'staff'
          ? {}
          : { price_centavos: cents, is_listed: listed === 'true' }),
      },
    );
  }
  return (
    <View style={styles.section}>
      <AppText variant="heading">Shop listing</AppText>
      {role !== 'staff' && (
        <>
          <Field
            label="Price (PHP)"
            value={price}
            onChangeText={setPrice}
            keyboardType="decimal-pad"
            maxLength={12}
            disabled={command.blocked}
          />
          <ChoiceGroup
            label="Listing visibility"
            value={listed}
            options={[
              { value: 'false', label: 'Hidden' },
              { value: 'true', label: 'Listed' },
            ]}
            onChange={setListed}
            disabled={command.blocked}
          />
        </>
      )}
      <ChoiceGroup
        label="Availability"
        value={availability}
        options={availabilityOptions}
        onChange={setAvailability}
        disabled={command.blocked}
      />
      <AppText variant="caption">
        A listing is visible only when its shop and catalog product are also
        published. Availability can be disabled independently of the stock
        count.
      </AppText>
      {!!error && <AppText accessibilityRole="alert">{error}</AppText>}
      <Button disabled={command.blocked} onPress={() => void save()}>
        Save listing
      </Button>
    </View>
  );
}
function MovementHistory({
  client,
  shopId,
  productId,
}: {
  client: Client;
  shopId: string;
  productId: string;
}) {
  const [page, setPage] = useState(0);
  const load = useCallback(
    (signal: AbortSignal) => movements(client, shopId, productId, page, signal),
    [client, shopId, productId, page],
  );
  const resource = useResource(`${shopId}:${productId}:${page}`, load);
  if (resource.loading) return <AppText>Loading stock history…</AppText>;
  if (resource.error) return <Problem retry={resource.retry} />;
  return (
    <View style={styles.section}>
      <AppText variant="heading">Stock history</AppText>
      {resource.data?.rows.length === 0 && (
        <AppText>No stock changes recorded yet.</AppText>
      )}
      {resource.data?.rows.map((row) => (
        <View key={row.id} style={styles.destinationCopy}>
          <AppText>
            {row.delta > 0 ? '+' : ''}
            {row.delta} units · {row.quantity_after} units after
          </AppText>
          <AppText>{row.reason}</AppText>
          <AppText variant="caption">
            {new Date(row.created_at).toLocaleString()} · Account{' '}
            {row.actor_id.slice(0, 8)}
          </AppText>
        </View>
      ))}
      <Paging
        page={page}
        more={resource.data?.more ?? false}
        onPage={setPage}
      />
    </View>
  );
}
