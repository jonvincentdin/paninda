import type { Client } from '@/lib/discovery/data';
export const sellerPageSize = 12;
const shopFields =
  'id,name,description,area,business_hours,is_published,archived_at,revision' as const;
export async function sellerShops(
  client: Client,
  userId: string,
  page: number,
  signal?: AbortSignal,
) {
  let query = client
    .from('shop_members')
    .select(`role,shops(${shopFields})`)
    .eq('user_id', userId)
    .order('shop_id')
    .range(page * 12, page * 12 + 12);
  if (signal) query = query.abortSignal(signal);
  const { data, error } = await query;
  if (error) throw error;
  return { rows: (data ?? []).slice(0, 12), more: (data?.length ?? 0) > 12 };
}
export async function sellerShop(
  client: Client,
  userId: string,
  shopId: string,
  signal?: AbortSignal,
) {
  let query = client
    .from('shop_members')
    .select(`role,shops(${shopFields})`)
    .eq('user_id', userId)
    .eq('shop_id', shopId);
  if (signal) query = query.abortSignal(signal);
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  return data;
}
export type SellerMembership = NonNullable<
  Awaited<ReturnType<typeof sellerShop>>
>;
export type SellerShop = NonNullable<SellerMembership['shops']>;
export async function inventory(
  client: Client,
  shopId: string,
  search: string,
  page: number,
  productId?: string,
  signal?: AbortSignal,
) {
  const fields =
    'shop_id,product_id,price_centavos,availability,is_listed,revision,products!inner(id,name,description,category,unit,is_published,catalog_shop_id,revision),inventory_balances(quantity,revision,updated_at)' as const;
  let query = productId
    ? client
        .from('shop_products')
        .select(fields)
        .eq('shop_id', shopId)
        .eq('product_id', productId)
        .limit(1)
    : client
        .rpc('search_inventory', {
          p_shop_id: shopId,
          p_query: search,
          p_page: page,
        })
        .select(fields);
  if (signal) query = query.abortSignal(signal);
  const { data, error } = await query;
  if (error) throw error;
  return { rows: (data ?? []).slice(0, 12), more: (data?.length ?? 0) > 12 };
}
export type InventoryItem = Awaited<
  ReturnType<typeof inventory>
>['rows'][number];
export async function team(
  client: Client,
  shopId: string,
  page: number,
  signal?: AbortSignal,
) {
  let query = client
    .from('shop_members')
    .select('user_id,role')
    .eq('shop_id', shopId)
    .order('user_id')
    .range(page * 12, page * 12 + 12);
  if (signal) query = query.abortSignal(signal);
  const { data, error } = await query;
  if (error) throw error;
  return { rows: (data ?? []).slice(0, 12), more: (data?.length ?? 0) > 12 };
}
export async function audit(
  client: Client,
  shopId: string,
  page: number,
  signal?: AbortSignal,
) {
  let query = client
    .from('shop_audit_log')
    .select('id,action,actor_id,details,created_at')
    .eq('shop_id', shopId)
    .order('created_at', { ascending: false })
    .order('id')
    .range(page * 12, page * 12 + 12);
  if (signal) query = query.abortSignal(signal);
  const { data, error } = await query;
  if (error) throw error;
  return { rows: (data ?? []).slice(0, 12), more: (data?.length ?? 0) > 12 };
}
export async function movements(
  client: Client,
  shopId: string,
  productId: string,
  page: number,
  signal?: AbortSignal,
) {
  let query = client
    .from('inventory_movements')
    .select('id,delta,quantity_after,reason,actor_id,created_at')
    .eq('shop_id', shopId)
    .eq('product_id', productId)
    .order('created_at', { ascending: false })
    .order('id')
    .range(page * 12, page * 12 + 12);
  if (signal) query = query.abortSignal(signal);
  const { data, error } = await query;
  if (error) throw error;
  return { rows: (data ?? []).slice(0, 12), more: (data?.length ?? 0) > 12 };
}
