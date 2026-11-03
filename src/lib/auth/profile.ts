import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

// Small validated projections over the CLI-generated hosted schema.
export type Profile = { id: string; display_name: string };
export type Membership = {
  shop_id: string;
  role: 'owner' | 'manager' | 'staff';
};

export async function loadProfile(
  client: SupabaseClient<Database>,
  userId: string,
): Promise<Profile> {
  const { data, error } = await client
    .from('profiles')
    .select('id,display_name')
    .eq('id', userId)
    .single();
  if (
    error ||
    !data ||
    typeof data.id !== 'string' ||
    typeof data.display_name !== 'string'
  )
    throw new Error('Profile unavailable');
  return { id: data.id, display_name: data.display_name };
}

export async function loadMemberships(
  client: SupabaseClient<Database>,
): Promise<Membership[]> {
  const { data, error } = await client
    .from('shop_members')
    .select('shop_id,role')
    .order('shop_id');
  if (error || !data) throw new Error('Memberships unavailable');
  return data.map((row) => {
    if (
      typeof row.shop_id !== 'string' ||
      !['owner', 'manager', 'staff'].includes(row.role)
    )
      throw new Error('Invalid membership');
    return { shop_id: row.shop_id, role: row.role as Membership['role'] };
  });
}
