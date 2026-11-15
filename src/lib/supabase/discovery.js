export const pageSize = 12;

export const literalSearch = (text = "") =>
  text.trim().slice(0, 120).replace(/[\\%_]/g, "\\$&");

export async function searchShops(
  client,
  { query = "", area = "", page = 0, signal } = {},
) {
  let request = client
    .from("shops")
    .select("id,name,description,area,business_hours,updated_at")
    .eq("is_published", true)
    .is("archived_at", null)
    .ilike("name", `%${literalSearch(query)}%`)
    .ilike("area", `%${literalSearch(area)}%`)
    .order("name")
    .order("id")
    .range(page * pageSize, (page + 1) * pageSize);
  if (signal) request = request.abortSignal(signal);
  const { data, error } = await request;
  if (error) throw new Error("Could not load stores.", { cause: error });
  return { rows: (data ?? []).slice(0, pageSize), more: data?.length > pageSize };
}

export async function searchOfferings(
  client,
  {
    query = "",
    area = "",
    category = "",
    availableOnly = false,
    shopId = null,
    productId = null,
    page = 0,
  } = {},
) {
  const { data, error } = await client
    .rpc("search_offerings", {
      p_query: query,
      p_area: area,
      p_category: category,
      p_available: availableOnly,
      p_shop_id: shopId,
      p_product_id: productId,
      p_page: page,
    })
    .select(
      "shop_id,product_id,price_centavos,availability,updated_at,products!inner(id,name,description,category,unit),shops!inner(id,name,area)",
    );
  if (error) throw new Error("Could not load products.", { cause: error });
  return { rows: (data ?? []).slice(0, pageSize), more: data?.length > pageSize };
}

export async function getPublishedShop(client, shopId) {
  const { data, error } = await client
    .from("shops")
    .select("id,name,description,area,business_hours,updated_at")
    .eq("id", shopId)
    .eq("is_published", true)
    .is("archived_at", null)
    .maybeSingle();
  if (error) throw new Error("Could not load this store.", { cause: error });
  return data;
}

export async function getPublishedProduct(client, productId) {
  const { data, error } = await client
    .from("products")
    .select("id,name,description,category,unit")
    .eq("id", productId)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw new Error("Could not load this product.", { cause: error });
  return data;
}

export async function listProductIdentifiers(client, productId) {
  const { data, error } = await client
    .from("product_identifiers")
    .select("barcode")
    .eq("product_id", productId)
    .order("barcode")
    .limit(20);
  if (error) throw new Error("Could not load identifiers.", { cause: error });
  return data ?? [];
}

export async function findProductByBarcode(client, barcode) {
  const { data, error } = await client
    .from("product_identifiers")
    .select("product_id")
    .eq("barcode", barcode)
    .maybeSingle();
  if (error) throw new Error("Could not look up this barcode.", { cause: error });
  return data?.product_id ?? null;
}

export async function listSavedStores(client, userId, page = 0) {
  const { data, error } = await client
    .from("saved_stores")
    .select("shop_id,shops(id,name,area,is_published,archived_at)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .order("shop_id")
    .range(page * pageSize, (page + 1) * pageSize);
  if (error) throw new Error("Could not load Saved Stores.", { cause: error });
  return { rows: (data ?? []).slice(0, pageSize), more: data?.length > pageSize };
}

export async function setStoreSaved(client, userId, shopId, saved) {
  const response = saved
    ? await client
        .from("saved_stores")
        .upsert(
          { user_id: userId, shop_id: shopId },
          { onConflict: "user_id,shop_id", ignoreDuplicates: true },
        )
    : await client
        .from("saved_stores")
        .delete()
        .eq("user_id", userId)
        .eq("shop_id", shopId);
  if (response.error)
    throw new Error("Could not update Saved Stores.", { cause: response.error });
}
