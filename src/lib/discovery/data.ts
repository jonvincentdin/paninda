import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/auth/database.types';

export type Client = SupabaseClient<Database>;
export const pageSize = 12;
export const categoryOptions = [
  { value: '', label: 'All categories' },
  { value: 'pantry', label: 'Pantry' },
  { value: 'bakery', label: 'Bakery' },
  { value: 'fresh', label: 'Fresh food' },
  { value: 'drinks', label: 'Drinks' },
  { value: 'household', label: 'Household' },
  { value: 'other', label: 'Other' },
] as const;
const shopColumns =
  'id,name,description,area,business_hours,updated_at' as const;
const offeringColumns =
  'shop_id,product_id,price_centavos,availability,updated_at,products!inner(id,name,description,category,unit),shops!inner(id,name,area)' as const;
export const literalSearch = (text: string) =>
  text
    .trim()
    .slice(0, 120)
    .replace(/[\\%_]/g, '\\$&');

export async function searchShops(
  client: Client,
  query: string,
  area: string,
  page: number,
  signal?: AbortSignal,
) {
  let request = client
    .from('shops')
    .select(shopColumns)
    .eq('is_published', true)
    .is('archived_at', null)
    .ilike('name', `%${literalSearch(query)}%`)
    .ilike('area', `%${literalSearch(area)}%`)
    .order('name')
    .order('id')
    .range(page * pageSize, (page + 1) * pageSize);
  if (signal) request = request.abortSignal(signal);
  const { data, error } = await request;
  if (error) throw new Error('Could not load stores');
  return {
    rows: (data ?? []).slice(0, pageSize),
    more: (data?.length ?? 0) > pageSize,
  };
}
export type Shop = Awaited<ReturnType<typeof searchShops>>['rows'][number];

export async function searchOfferings(
  client: Client,
  filters: {
    query?: string;
    area?: string;
    category?: string;
    shopId?: string;
    productId?: string;
    availableOnly?: boolean;
    page: number;
  },
  signal?: AbortSignal,
) {
  let request = client
    .from('shop_products')
    .select(offeringColumns)
    .eq('is_listed', true)
    .eq('shops.is_published', true)
    .is('shops.archived_at', null)
    .eq('products.is_published', true)
    .ilike('products.name', `%${literalSearch(filters.query ?? '')}%`)
    .ilike('shops.area', `%${literalSearch(filters.area ?? '')}%`)
    .order('product_id')
    .order('shop_id')
    .range(filters.page * pageSize, (filters.page + 1) * pageSize);
  if (filters.category)
    request = request.eq('products.category', filters.category);
  if (filters.shopId) request = request.eq('shop_id', filters.shopId);
  if (filters.productId) request = request.eq('product_id', filters.productId);
  if (filters.availableOnly) request = request.eq('availability', 'available');
  if (signal) request = request.abortSignal(signal);
  const { data, error } = await request;
  if (error) throw new Error('Could not load products');
  return {
    rows: (data ?? []).slice(0, pageSize),
    more: (data?.length ?? 0) > pageSize,
  };
}
export type Offering = Awaited<
  ReturnType<typeof searchOfferings>
>['rows'][number];

export async function getShop(
  client: Client,
  id: string,
  signal?: AbortSignal,
) {
  let request = client
    .from('shops')
    .select(shopColumns)
    .eq('id', id)
    .eq('is_published', true)
    .is('archived_at', null);
  if (signal) request = request.abortSignal(signal);
  const { data, error } = await request.maybeSingle();
  if (error) throw new Error('Could not load this store');
  return data;
}
export async function getProduct(
  client: Client,
  id: string,
  signal?: AbortSignal,
) {
  let request = client
    .from('products')
    .select('id,name,description,category,unit')
    .eq('id', id)
    .eq('is_published', true);
  if (signal) request = request.abortSignal(signal);
  const { data, error } = await request.maybeSingle();
  if (error) throw new Error('Could not load this product');
  return data;
}
export async function productIdentifiers(client: Client, id: string) {
  const { data, error } = await client
    .from('product_identifiers')
    .select('barcode')
    .eq('product_id', id)
    .order('barcode')
    .limit(20);
  if (error) throw new Error('Could not load identifiers');
  return data ?? [];
}
export async function findBarcode(client: Client, barcode: string) {
  const { data, error } = await client
    .from('product_identifiers')
    .select('product_id')
    .eq('barcode', barcode)
    .maybeSingle();
  if (error) throw new Error('Could not look up this barcode');
  return data?.product_id ?? null;
}
export async function savedStores(
  client: Client,
  userId: string,
  page: number,
  signal?: AbortSignal,
) {
  let request = client
    .from('saved_stores')
    .select('shop_id,shops(id,name,area,is_published,archived_at)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .order('shop_id')
    .range(page * pageSize, (page + 1) * pageSize);
  if (signal) request = request.abortSignal(signal);
  const { data, error } = await request;
  if (error) throw new Error('Could not load Saved Stores');
  return {
    rows: (data ?? []).slice(0, pageSize),
    more: (data?.length ?? 0) > pageSize,
  };
}
export async function isStoreSaved(
  client: Client,
  userId: string,
  shopId: string,
) {
  const { data, error } = await client
    .from('saved_stores')
    .select('shop_id')
    .eq('user_id', userId)
    .eq('shop_id', shopId)
    .maybeSingle();
  if (error) throw new Error('Could not load saved state');
  return Boolean(data);
}
export async function setStoreSaved(
  client: Client,
  userId: string,
  shopId: string,
  saved: boolean,
) {
  const result = saved
    ? await client
        .from('saved_stores')
        .upsert(
          { user_id: userId, shop_id: shopId },
          { onConflict: 'user_id,shop_id', ignoreDuplicates: true },
        )
    : await client
        .from('saved_stores')
        .delete()
        .eq('user_id', userId)
        .eq('shop_id', shopId);
  if (result.error) throw new Error('Could not update Saved Stores');
}
