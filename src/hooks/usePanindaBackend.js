import {useCallback, useEffect, useMemo, useState} from "react";
import {
  backendConfig,
  confirmEmailVerification,
  getSession,
  getSupabaseClient,
  listSavedStores,
  listProductIdentifiers,
  listSellerShops,
  listShopAudit,
  listShopTeam,
  loadProfile,
  observeSession,
  requestPasswordReset,
  requestEmailVerification,
  runSellerCommand,
  searchInventory,
  searchOfferings,
  searchProductByPhoto,
  searchShops,
  setStoreSaved,
  signIn,
  signOut,
  signUp,
  updateDisplayName,
  updatePassword,
} from "../lib/supabase/index.js";

const first = value => Array.isArray(value) ? value[0] : value;
const title = value => value ? value[0].toUpperCase() + value.slice(1) : "";
const palette = ["#dce9df", "#eee3cf", "#d9e6eb", "#eadfe6"];
const visual = id => {
  const sum = [...String(id)].reduce((total, character) => total + character.charCodeAt(0), 0);
  return {color: palette[sum % palette.length], ink: "#34513c", shape: "box"};
};

export const mapBackendShop = (shop, role) => ({
  ...shop,
  hours: shop.business_hours || "Hours not provided",
  businessHours: shop.business_hours || "",
  lifecycle: shop.archived_at ? "archived" : shop.is_published ? "published" : "draft",
  open: !shop.archived_at,
  ...(role ? {sellerId: "seller-1"} : {}),
  role: role ? title(role) : undefined,
  initials: shop.name.split(/\s+/).map(word => word[0]).join("").slice(0, 2).toUpperCase(),
  code: `PANINDA-${shop.id.slice(0, 8).toUpperCase()}`,
  ...visual(shop.id),
});

export const mapBackendOffering = row => {
  const product = first(row.products) || {};
  const shop = first(row.shops) || {};
  const productId = row.product_id || product.id;
  return {
    id: `${row.shop_id}:${productId}`,
    productId,
    catalogId: productId,
    catalogOwnerStoreId: product.catalog_shop_id,
    storeId: row.shop_id,
    name: product.name || "Unnamed product",
    description: product.description || "",
    category: title(product.category || "other"),
    unit: product.unit || "1 item",
    price: Number(row.price_centavos || 0) / 100,
    stock: row.inventory_balances ? Number(first(row.inventory_balances)?.quantity || 0) : row.availability === "available" ? 1 : 0,
    listed: row.is_listed ?? true,
    available: row.availability !== "unavailable",
    availability: row.availability || "available",
    revision: row.revision,
    productRevision: product.revision,
    label: (product.name || "Item").split(/\s+/)[0].toUpperCase(),
    code: productId ? productId.slice(0, 8).toUpperCase() : "ITEM",
    brand: shop.name || "Local catalog",
    ...visual(productId),
  };
};

const mergeById = (...groups) => {
  const result = new Map();
  groups.flat().forEach(item => result.set(item.id, {...result.get(item.id), ...item}));
  return [...result.values()];
};

export default function usePanindaBackend() {
  const client = useMemo(() => getSupabaseClient(), []);
  const enabled = Boolean(client);
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [publicStores, setPublicStores] = useState([]);
  const [publicProducts, setPublicProducts] = useState([]);
  const [sellerStores, setSellerStores] = useState([]);
  const [sellerProducts, setSellerProducts] = useState([]);
  const [team, setTeam] = useState([]);
  const [history, setHistory] = useState([]);
  const [saved, setSaved] = useState([]);
  const [emailVerification, setEmailVerification] = useState({status: "idle", error: ""});
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(enabled ? "" : "Supabase is not configured. Showing the local interface preview.");

  const user = session?.user ? {
    id: session.user.id,
    accountId: session.user.id,
    email: session.user.email,
    name: profile?.display_name || session.user.email?.split("@")[0] || "Paninda member",
    accountRole: profile?.account_role,
    emailVerified: Boolean(profile?.email_verified_at),
    emailVerifiedAt: profile?.email_verified_at || null,
  } : null;

  const refreshPublic = useCallback(async () => {
    if (!client) return;
    const [shopsResult, offeringsResult] = await Promise.all([searchShops(client), searchOfferings(client)]);
    setPublicStores(shopsResult.rows.map(row => mapBackendShop(row)));
    setPublicProducts(offeringsResult.rows.map(mapBackendOffering));
  }, [client]);

  const refreshAccount = useCallback(async currentSession => {
    if (!client) return;
    const activeSession = currentSession ?? await getSession(client);
    setSession(activeSession);
    if (!activeSession?.user) {
      setProfile(null); setSaved([]); setSellerStores([]); setSellerProducts([]); setTeam([]); setHistory([]);
      return;
    }
    const userId = activeSession.user.id;
    const [nextProfile, savedResult, memberships] = await Promise.all([
      loadProfile(client, userId),
      listSavedStores(client, userId),
      listSellerShops(client, userId),
    ]);
    setProfile(nextProfile);
    setSaved(savedResult.rows.map(row => row.shop_id));
    const shops = memberships.rows.map(row => mapBackendShop(first(row.shops), row.role));
    setSellerStores(shops);
    const details = await Promise.all(shops.map(async shop => {
      const [inventoryResult, teamResult, auditResult] = await Promise.all([
        searchInventory(client, {shopId: shop.id}),
        listShopTeam(client, shop.id),
        listShopAudit(client, shop.id),
      ]);
      const inventory = await Promise.all(inventoryResult.rows.map(async row => {
        const item = mapBackendOffering(row);
        const identifiers = await listProductIdentifiers(client, item.productId);
        return {...item, identifiers: identifiers.map(entry => ({type: "Barcode", value: entry.barcode}))};
      }));
      return {shop, inventory, team: teamResult.rows, audit: auditResult.rows};
    }));
    setSellerProducts(details.flatMap(group => group.inventory));
    const teamByUser = new Map();
    details.forEach(group => group.team.forEach(member => {
      const current = teamByUser.get(member.user_id) || {
        id: member.user_id,
        accountId: member.user_id,
        name: member.user_id === userId ? (nextProfile.display_name || activeSession.user.email) : `Member ${member.user_id.slice(0, 8)}`,
        email: member.user_id === userId ? activeSession.user.email : "Private account",
        initials: member.user_id === userId ? (nextProfile.display_name || "ME").split(/\s+/).map(part => part[0]).join("").slice(0, 2).toUpperCase() : "TM",
        storeIds: [], storeRoles: {}, role: title(member.role),
      };
      current.storeIds.push(group.shop.id);
      current.storeRoles[group.shop.id] = title(member.role);
      teamByUser.set(member.user_id, current);
    }));
    setTeam([...teamByUser.values()]);
    setHistory(details.flatMap(group => group.audit.map(entry => ({
      id: entry.id, storeId: group.shop.id, product: entry.details?.product_id || entry.action,
      delta: entry.details?.delta, quantity: entry.details?.quantity,
      reason: entry.details?.reason || entry.action.replaceAll("_", " "), actor: entry.actor_id,
      date: new Intl.DateTimeFormat("en-PH", {dateStyle: "medium", timeStyle: "short"}).format(new Date(entry.created_at)),
    }))));
  }, [client]);

  const refresh = useCallback(async currentSession => {
    if (!client) return;
    setLoading(true); setError("");
    try { await Promise.all([refreshPublic(), refreshAccount(currentSession)]); }
    catch (problem) { setError(problem.message || "Paninda could not load live data."); }
    finally { setLoading(false); }
  }, [client, refreshAccount, refreshPublic]);

  useEffect(() => {
    if (!client) return undefined;
    const timer = globalThis.setTimeout(() => refresh(), 0);
    const unsubscribe = observeSession(client, ({session: nextSession}) => { refreshAccount(nextSession).catch(problem => setError(problem.message)); });
    return () => {globalThis.clearTimeout(timer); unsubscribe();};
  }, [client, refresh, refreshAccount]);

  const login = useCallback(async (credentials, {pendingStoreId, displayName} = {}) => {
    const data = await signIn(client, credentials);
    if (displayName) await updateDisplayName(client, data.user.id, displayName);
    if (pendingStoreId) await setStoreSaved(client, data.user.id, pendingStoreId, true);
    await refresh(data.session);
    return data;
  }, [client, refresh]);
  const register = useCallback(async values => {
    const data = await signUp(client, values);
    if (data.session) {
      if (!data.existingAccount) await updateDisplayName(client, data.user.id, values.name);
      await refresh(data.session);
    }
    return data;
  }, [client, refresh]);
  const logout = useCallback(async () => { await signOut(client); await refreshAccount(null); }, [client, refreshAccount]);
  const recover = useCallback(email => requestPasswordReset(client, email), [client]);
  const requestVerification = useCallback(async () => {
    if (!session?.user?.email) throw new Error("Sign in before verifying your email.");
    setEmailVerification({status: "sending", error: ""});
    try {
      await requestEmailVerification(client, session.user.email);
      setEmailVerification({status: "sent", error: ""});
    } catch (problem) {
      setEmailVerification({status: "error", error: problem.message || "Verification email could not be sent."});
      throw problem;
    }
  }, [client, session]);
  const completeVerification = useCallback(async () => {
    if (!session?.user) return;
    setEmailVerification({status: "checking", error: ""});
    try {
      await confirmEmailVerification(client);
      const nextProfile = await loadProfile(client, session.user.id);
      setProfile(nextProfile);
      setEmailVerification({status: "verified", error: ""});
      if (typeof window !== "undefined")
        window.history.replaceState(null, "", `${window.location.pathname}#/settings`);
    } catch (problem) {
      setEmailVerification({status: "error", error: problem.message || "Email verification could not be completed."});
    }
  }, [client, session]);
  useEffect(() => {
    if (typeof window === "undefined" || !session?.user || !window.location.hash.includes("verify_email=1")) return undefined;
    const timer = globalThis.setTimeout(() => completeVerification(), 0);
    return () => globalThis.clearTimeout(timer);
  }, [completeVerification, session]);
  const changePassword = useCallback(password => updatePassword(client, password), [client]);
  const changeName = useCallback(async name => { const next = await updateDisplayName(client, session.user.id, name); setProfile(next); }, [client, session]);
  const saveStore = useCallback(async (shopId, shouldSave) => {
    await setStoreSaved(client, session.user.id, shopId, shouldSave);
    setSaved(current => shouldSave ? [...new Set([...current, shopId])] : current.filter(id => id !== shopId));
  }, [client, session]);
  const command = useCallback(async (action, payload, shopId = null) => {
    const result = await runSellerCommand(client, {shopId, action, payload, operationId: crypto.randomUUID(), actorId: session.user.id});
    await Promise.all([refreshPublic(), refreshAccount(session)]);
    return result;
  }, [client, refreshAccount, refreshPublic, session]);
  const scan = useCallback(async image => {
    const result = await searchProductByPhoto({image, accessToken: session?.access_token});
    if (!result.title) return [];
    const offerings = await searchOfferings(client, {query: result.title});
    return offerings.rows.map(mapBackendOffering);
  }, [client, session]);

  return {
    enabled, configured: backendConfig, loading, error, retry: refresh,
    user, session, saved, stores: mergeById(publicStores, sellerStores),
    publicStores, publicProducts, sellerStores, sellerProducts,
    products: mergeById(publicProducts, sellerProducts), team, history,
    login, register, logout, recover, changePassword, changeName, saveStore, command, scan,
    emailVerification, requestVerification, completeVerification,
  };
}
