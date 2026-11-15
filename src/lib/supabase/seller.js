export const sellerPageSize = 12;

export async function listSellerShops(client, userId, page = 0) {
  const { data, error } = await client
    .from("shop_members")
    .select(
      "role,shops(id,name,description,area,business_hours,is_published,archived_at,revision)",
    )
    .eq("user_id", userId)
    .order("shop_id")
    .range(page * sellerPageSize, (page + 1) * sellerPageSize);
  if (error) throw new Error("Could not load seller shops.", { cause: error });
  return {
    rows: (data ?? []).slice(0, sellerPageSize),
    more: data?.length > sellerPageSize,
  };
}

export async function searchInventory(
  client,
  { shopId, query = "", page = 0 },
) {
  const { data, error } = await client
    .rpc("search_inventory", {
      p_shop_id: shopId,
      p_query: query,
      p_page: page,
    })
    .select(
      "shop_id,product_id,price_centavos,availability,is_listed,revision,products!inner(id,name,description,category,unit,is_published,catalog_shop_id,revision),inventory_balances(quantity,revision,updated_at)",
    );
  if (error) throw new Error("Could not load inventory.", { cause: error });
  return {
    rows: (data ?? []).slice(0, sellerPageSize),
    more: data?.length > sellerPageSize,
  };
}

export async function listShopTeam(client, shopId, page = 0) {
  const { data, error } = await client
    .from("shop_members")
    .select("user_id,role")
    .eq("shop_id", shopId)
    .order("user_id")
    .range(page * sellerPageSize, (page + 1) * sellerPageSize);
  if (error) throw new Error("Could not load the shop team.", { cause: error });
  return {
    rows: (data ?? []).slice(0, sellerPageSize),
    more: data?.length > sellerPageSize,
  };
}

export async function listShopAudit(client, shopId, page = 0) {
  const { data, error } = await client
    .from("shop_audit_log")
    .select("id,action,actor_id,details,created_at")
    .eq("shop_id", shopId)
    .order("created_at", { ascending: false })
    .order("id")
    .range(page * sellerPageSize, (page + 1) * sellerPageSize);
  if (error) throw new Error("Could not load shop history.", { cause: error });
  return {
    rows: (data ?? []).slice(0, sellerPageSize),
    more: data?.length > sellerPageSize,
  };
}

export async function listInventoryMovements(
  client,
  { shopId, productId, page = 0 },
) {
  const { data, error } = await client
    .from("inventory_movements")
    .select("id,delta,quantity_after,reason,actor_id,created_at")
    .eq("shop_id", shopId)
    .eq("product_id", productId)
    .order("created_at", { ascending: false })
    .order("id")
    .range(page * sellerPageSize, (page + 1) * sellerPageSize);
  if (error)
    throw new Error("Could not load inventory history.", { cause: error });
  return data ?? [];
}

export async function runSellerCommand(
  client,
  { shopId = null, action, payload, operationId, actorId },
) {
  if (!operationId || !actorId || !action)
    throw new Error("Seller commands require an actor and operation ID.");
  const { data, error } = await client.rpc("seller_command", {
    p_shop_id: shopId,
    p_action: action,
    p_payload: payload,
    p_operation_id: operationId,
    p_expected_actor: actorId,
  });
  if (error) throw new Error(error.message || "Seller command failed.", { cause: error });
  return data;
}
