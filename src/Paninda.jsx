import {initialReviews, ratingSummary, saveReview, toggleReviewLike} from "./reviews.js";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import {
  App as AntApp,
  Alert,
  Button,
  ConfigProvider,
  theme as antTheme,
  Drawer,
  Empty,
  Modal,
  Tag,
} from "antd";
import {
  ArrowRightOutlined,
  CheckCircleOutlined,
  EnvironmentOutlined,
  HeartFilled,
  HeartOutlined,
  ShopOutlined,
} from "@ant-design/icons";
import "@fontsource/manrope/latin-600.css";
import "@fontsource/manrope/latin-700.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import CustomerHome from "./components/CustomerHome.jsx";
import CustomerView from "./components/CustomerView.jsx";
import SellerView from "./components/SellerView.jsx";
import Marketplace, { StoreDetails } from "./components/Marketplace.jsx";
import Account from "./components/AccountDetails.jsx";
import SplashScreen from "./components/SplashScreen.jsx";
import LoginPage from "./components/LoginPage.jsx";
import SignupPage from "./components/SignupPage.jsx";
import ForgotPasswordPage from "./components/RecoveryPage.jsx";
import SellerWorkspace from "./components/SellerWorkspace.jsx";
import ReservationCheckout from "./components/ReservationCheckout.jsx";
import Reservations from "./components/Reservations.jsx";
import MessagingWidget from "./components/MessagingWidget.jsx";
import { conversationId, startConversation, sendMessage, readConversation, visibleThreads } from "./messaging.js";
import ProductScanner from "./components/ProductScanner.jsx";
import { availableQuantity, createReservation, updateReservation, submitPaymentProof, moveStock } from "./commerce.js";
import ProductArt from "./components/ProductArt.jsx";
import ProductQuantity from "./components/ProductQuantity.jsx";
import CompletionPages, {AuthExtras} from "./components/CompletionPages.jsx";
import SellerCompletionPages from "./components/SellerCompletionPages.jsx";
import SalesPages from "./components/SalesPages.jsx";
import ReservationScenarioPages from "./components/ReservationScenarioPages.jsx";
import {initialCompletion, sampleReservation} from "./completion-data.js";
import {CodeEntry, PhotoSearchPreview} from "./components/DiscoveryEntry.jsx";
import {
  initialProducts,
  initialStores,
  initialTeam,
  initialHistory,
  peso,
} from "./data.js";
import { ThemeContext } from "./components/theme-context.js";
import usePanindaBackend from "./hooks/usePanindaBackend.js";
import "./theme.css";
import "./Paninda.css";
import "./Completion.css";
const authPages = ["login", "signup", "forgot-password", "check-email", "set-password", "session"];
const customerPages = ["home", "browse", "stores", "saved", "account", "reservations", "reservation-detail", "checkout", "reservation-submitted", "reservation-proposal", "reservation-partial", "payment-proof", "purchases", "notification-settings", "settings", "about", "messages", "drafts", "conflict", "code-entry", "photo-search", "access-denied", "not-found"];
const sellerSections = ["home", "inventory", "catalog-editor", "details", "add-store", "team", "history", "reservations", "payments", "movement", "stock-adjustment", "cross-shop-transfer", "store-qr", "shops", "shop-lifecycle", "attach-product", "ownership", "pos", "pos-review", "pos-result", "sales", "reservation-review", "payment-review", "notification-settings", "settings", "messages", "drafts", "conflict"];
const storeIdFromHash = () => {
  const match = location.hash.match(/^#\/stores\/([^/?#]+)/);
  if (!match) return null;
  try {return decodeURIComponent(match[1]);} catch {return null;}
};
const route = () => {
  let path = location.hash.replace("#/", "").split("?")[0];
  path =
    { "sign-in": "login", "sign-up": "signup", forgot: "forgot-password" }[
      path
    ] || path;
  if (!path || path === "splash") return "splash";
  if (authPages.includes(path)) return path;
  if (path === "seller") return "seller/home";
  if (path.startsWith("seller/") && (sellerSections.includes(path.split("/")[1]) || /^seller\/(listing|identifiers|photos)\/[^/]+$/.test(path)))
    return path;
  if (path.startsWith("stores/")) return "stores";
  if (/^(product|receipt)\/[^/]+$/.test(path)) return path;
  return customerPages.includes(path) ? path : "not-found";
};
function PanindaApp() {
  const { message, modal } = AntApp.useApp();
  const backend = usePanindaBackend();
  const [routePage, setPage] = useState(route);
  const [commerce, setCommerce] = useState({products: initialProducts, history: initialHistory, reservations: []});
  const {products: fixtureProducts, history: fixtureHistory, reservations} = commerce;
  const setProducts = (update) => setCommerce(prev => ({...prev, products: typeof update === "function" ? update(prev.products) : update}));
  const setHistory = (update) => setCommerce(prev => ({...prev, history: typeof update === "function" ? update(prev.history) : update}));
  const [selectedActiveStoreId, setActiveStoreId] = useState("s1");
  const activeStoreId = backend.enabled && backend.sellerStores.length && !backend.sellerStores.some(store => store.id === selectedActiveStoreId) ? backend.sellerStores[0].id : selectedActiveStoreId;
  const [conversations, setConversations] = useState([{
    id: "s1:alex@paninda.ph",
    storeId: "s1",
    customer: { name: "Alex Reyes", email: "alex@paninda.ph" },
    reservationId: "R-1001",
    messages: [
      { id: "msg-1", sender: "customer", text: "Is pickup at 5:00 PM possible?", createdAt: "2026-11-06T08:45:00+08:00", readBy: ["customer"] },
      { id: "msg-2", sender: "seller", text: "Yes. Please wait for your reservation confirmation.", createdAt: "2026-11-06T08:48:00+08:00", readBy: ["seller"] },
    ],
  }]);
  const [paymentQR, setPaymentQR] = useState(null);
  const [completion, setCompletion] = useState(initialCompletion);
  const updateCompletion = values => setCompletion(prev => ({...prev,...values}));
  const readNotification = id => updateCompletion({notifications: completion.notifications.map(item => item.id === id ? {...item, read: true} : item)});
  const readAllNotifications = role => updateCompletion({notifications: completion.notifications.map(item => item.role === role ? {...item, read: true} : item)});
  const changeActiveStore = id => {setActiveStoreId(id);updateCompletion({saleBag:[]})};
  const [pendingProfile, setPendingProfile] = useState(null);
  const [cart, setCart] = useState({storeId: null, items: []});
  const [discoveryQuery, setDiscoveryQuery] = useState("");
  const [reservationToOpen, setReservationToOpen] = useState(null);
  const [pendingCheckout, setPendingCheckout] = useState(false);
  const [storeRecords, setStores] = useState(initialStores);
  const [reviews, setReviews] = useState(initialReviews);
  const fixtureStores = storeRecords.map(store => ({...store, ...ratingSummary(reviews.filter(r => r.storeId === store.id))}));
  const stores = backend.enabled ? backend.stores : fixtureStores;
  const products = backend.enabled ? backend.products : fixtureProducts;
  const history = backend.enabled ? backend.history : fixtureHistory;
  const publicStores = backend.enabled ? backend.publicStores : stores.filter(store => !["draft", "archived"].includes(store.lifecycle));
  const customerProducts = products.filter(p => publicStores.some(store => store.id === p.storeId)).map(p => ({...p, stock: availableQuantity(p, reservations)}));
  const [localSaved, setSaved] = useState([]);
  const [localUser, setUser] = useState(null);
  const saved = backend.enabled ? backend.saved : localSaved;
  const user = backend.enabled ? backend.user : localUser;
  const customerUser = backend.enabled ? (user?.accountRole === "customer" ? user : null) : user;
  const previewCustomer = completion.persona === "Signed out" ? null : {
    name: "Alex Reyes",
    email: "alex@paninda.ph",
    accountId: "11111111-1111-4111-8111-111111111111",
  };
  const effectiveUser = customerUser || (!backend.enabled ? previewCustomer : null);
  const page = routePage === "account" && !effectiveUser ? "login" : routePage;
  const [authRole, setAuthRole] = useState("customer");
  const [localSellerUser, setSellerUser] = useState({
    name: "Jamie Cruz",
    email: "jamie@paninda.ph",
  });
  const [storeId, setStoreId] = useState(storeIdFromHash);
  const [productId, setProductId] = useState(null);
  const [scanOpen, setScanOpen] = useState(false);
  const [pendingSave, setPendingSave] = useState(null);
  const sellerUser = backend.enabled ? (user || {name: "Seller", email: ""}) : localSellerUser;
  const [localTeam, setTeam] = useState(initialTeam);
  const team = backend.enabled ? backend.team : localTeam;
  useEffect(() => {
    document.title = "Paninda — Good finds, close to home";
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        "Discover neighborhood stores, reserve everyday essentials, and collect your order nearby.",
      );
    const sync = () => {
      setPage(route());
      setScanOpen(false);
      setStoreId(storeIdFromHash());
      setProductId(null);
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const navigate = useCallback(
    (next, options = {}) => {
      if (next === "account" && !customerUser) {
        next = "login";
        setAuthRole("customer");
      }
      if (next.startsWith("seller/") && backend.enabled && !options.authenticated) {
        if (!user) {
          next = "login";
          setAuthRole("seller");
        } else if (user.accountRole !== "seller") {
          next = "access-denied";
          message.error("This is a Customer account. Use a separate Seller account to open the seller workspace.");
        }
      }
      if (next === "browse" && !options.keepQuery) setDiscoveryQuery("");
      setReservationToOpen(null);
      setPage(next);
      setStoreId(null);
      setProductId(null);
      setScanOpen(false);
      if (options.replace) window.history.replaceState(null, "", `#/${next}`);
      else location.hash = `/${next}`;
      window.scrollTo({ top: 0, behavior: "instant" });
    },
    [backend.enabled, customerUser, message, user, setAuthRole, setStoreId, setProductId, setScanOpen, setReservationToOpen, setDiscoveryQuery],
  );
  const continueFromSplash = useCallback(() => navigate("login"), [navigate]);
  useEffect(() => {
    if (routePage === "account" && !customerUser)
      window.history.replaceState(null, "", "#/login");
  }, [backend.enabled, customerUser, routePage]);
  useEffect(() => {
    document.title =
      ({
        splash: "Welcome",
        login: "Sign in",
        signup: "Create account",
        "forgot-password": "Password recovery",
      }[page] || "Your neighborhood") + " - Paninda";
  }, [page]);
  const openStore = (id) => {
    setProductId(null);
    if (!id) {
      navigate("stores");
      return;
    }
    setPage("stores");
    setStoreId(id);
    location.hash = `/stores/${encodeURIComponent(id)}`;
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const toggleSave = async (id) => {
    if (!customerUser) {
      setPendingSave(id);
      setAuthRole("customer");
      navigate("login");
      message.info("Sign in to save this store.");
      return;
    }
    try {
      if (backend.enabled) await backend.saveStore(id, !saved.includes(id));
      else setSaved((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
    } catch (problem) { message.error(problem.message || "Could not update Saved Stores."); }
  };
  const completeAuth = async (values) => {
    if (backend.enabled) {
      const displayName = pendingProfile?.email?.toLowerCase() === values.email.trim().toLowerCase() ? pendingProfile.name : undefined;
      await backend.login({...values, role: authRole}, {pendingStoreId: authRole === "customer" ? pendingSave : null, displayName});
      setPendingSave(null);
      navigate(authRole === "seller" ? "seller/home" : pendingSave ? "saved" : pendingCheckout ? "checkout" : "home");
      setPendingCheckout(false);
      message.success(authRole === "seller" ? "Welcome back. Your seller workspace is ready." : "Welcome back to Paninda.");
      return;
    }
    const profile = { name: pendingProfile?.email?.toLowerCase() === values.email.trim().toLowerCase() ? pendingProfile.name : values.name?.trim() || (authRole === "seller" ? "Jamie Cruz" : "Alex Reyes"), email: values.email.trim(), accountRole: authRole };
    if (authRole === "seller") {
      setSellerUser(profile);
      setTeam((prev) =>
        prev.map((member) =>
          member.id === "u1"
            ? {
                ...member,
                name: profile.name,
                initials: profile.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2),
              }
            : member,
        ),
      );
      setPendingSave(null);
      navigate("seller/home");
      message.success(
        "Welcome back. Your stores are ready.",
      );
      return;
    }
    setUser(profile);
    if (pendingSave) {
      setSaved((prev) =>
        prev.includes(pendingSave) ? prev : [...prev, pendingSave],
      );
      setPendingSave(null);
      navigate("saved");
    } else if (pendingCheckout) {setPendingCheckout(false); navigate("checkout");}
    else navigate("home");
    message.success(
      "Welcome back to Paninda.",
    );
  };
  const signOut = async () => {
    if (backend.enabled) await backend.logout();
    setUser(null);
    setSaved([]);
    setPendingSave(null);
    setPendingCheckout(false);
    setAuthRole("customer");
    navigate("login");
  };
  const signOutSeller = async () => {
    if (backend.enabled) await backend.logout();
    setSellerUser({ name: "Jamie Cruz", email: "jamie@paninda.ph" });
    setAuthRole("seller");
    navigate("login");
  };
  const product = customerProducts.find((p) => p.id === productId);
  const productStore = product && stores.find((s) => s.id === product.storeId);
  const selectedStore = publicStores.find((s) => s.id === storeId);
  const isSeller = page.startsWith("seller/");
  const sellerSection = isSeller ? page.split("/")[1] : "inventory";
  const activeSellerStore = backend.enabled ? backend.sellerStores.find(store => store.id === activeStoreId) || backend.sellerStores[0] : null;
  const sellerRole = backend.enabled ? (activeSellerStore?.role || "Owner") : completion.persona === "Manager" || completion.persona === "Staff" ? completion.persona : "Owner";
  const sellerCommand = async (action, payload, shopId) => {
    try {return await backend.command(action, payload, shopId);}
    catch (problem) {message.error(problem.message || "The seller change could not be saved."); return false;}
  };
  const commit = (result) => {
    if (result.error) {message.error(result.error); return false;}
    setCommerce(result.state); return true;
  };
  const reserveProduct = (p, quantity) => {
    const add = () => {
      const current = cart.storeId === p.storeId ? cart.items : [];
      const existing = current.find(i => i.productId === p.id);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity + (existing?.quantity || 0) > p.stock) {message.info("Choose a quantity within the available stock."); return;}
      setCart({storeId: p.storeId, items: existing ? current.map(i => i.productId === p.id ? {...i, quantity: i.quantity + quantity} : i) : [...current, {productId: p.id, quantity}]});
      setProductId(null); message.success("Added to your reservation bag.");
    };
    if (cart.items.length && cart.storeId !== p.storeId) modal.confirm({title: "Start a reservation at another store?", content: "Each reservation is for one store. Replace the items currently in your bag? Submitted reservations stay in your history.", okText: "Replace bag", onOk: add});
    else add();
  };
  const signInToReserve = () => {setPendingCheckout(true); setAuthRole("customer"); navigate("login");};
  const submitReservation = (values) => {
    if (completion.connection !== "online") {message.error("Return online before submitting a reservation."); return;}
    if (!effectiveUser) {signInToReserve(); return;}
    const store = stores.find(s => s.id === cart.storeId);
    if (values.method === "qr" && (!paymentQR?.url || store?.sellerId !== "seller-1")) {message.error("This seller has not provided a QR image. Choose cash."); return;}
    const result = createReservation(commerce, {...values, ...cart, customer: effectiveUser}, stores);
    if (commit(result)) {setCart({storeId: null, items: []}); navigate("reservation-submitted"); message.success("Reservation request recorded in this session.");}
  };
  const reservationAction = (id, action) => {
    if (id === "R-1001") {
      const current = completion.reservationScenario;
      const next = {
        accept: current === "Pending review" ? "Accepted" : null,
        ready: current === "Accepted" ? "Ready for pickup" : null,
        complete: current === "Ready for pickup" ? "Completed" : null,
        cancel: current === "Pending review" ? "Cancelled" : null,
        decline: !["Completed", "Cancelled", "Declined", "Ready for pickup"].includes(current) ? "Declined" : null,
      }[action];
      if (!next) { message.error("That action is not available in this scenario."); return; }
      updateCompletion({ reservationScenario: next });
      message.success(`R-1001 is now ${next.toLowerCase()}.`);
      return;
    }
    if (commit(updateReservation(commerce, id, action, sellerUser.name))) message.success("Reservation updated.");
  };
  const submitProof = (id, proof) => {
    const reservation = reservations.find(r => r.id === id);
    if (!stores.some(s => s.id === reservation?.storeId && s.sellerId === "seller-1") || !paymentQR?.url) {message.error("The seller needs to provide a payment QR before you pay."); return;}
    if (commit(submitPaymentProof(commerce, id, proof, effectiveUser?.email))) message.success("Payment proof submitted for seller review.");
  };
  const openReservation = (id, seller = false) => {navigate(seller ? "seller/reservations" : "reservations"); setReservationToOpen(id);};
  const chatActor = {role: isSeller ? "seller" : "customer", email: isSeller ? sellerUser.email : effectiveUser?.email, name: isSeller ? sellerUser.name : effectiveUser?.name, storeId: activeStoreId, managedStoreIds: stores.filter(s => s.sellerId === "seller-1").map(s => s.id)};
  const startChat = (id, customer) => {
    const store = stores.find(s => s.id === id);
    if (!store || !customer || (isSeller ? id !== activeStoreId || !chatActor.managedStoreIds.includes(id) : customer.email !== effectiveUser?.email)) return null;
    const threadId = conversationId(id, customer.email);
    setConversations(prev => startConversation(prev, store, customer).threads || prev);
    return threadId;
  };
  const sendChat = (id, text) => {
    const result = sendMessage(conversations, id, text, chatActor);
    if (result.error) {message.error(result.error); return false;}
    setConversations(result.threads); return true;
  };
  const fixtureReservation = sampleReservation(completion.reservationScenario);
  const displayReservations = [fixtureReservation, ...reservations.filter((reservation) => reservation.id !== fixtureReservation.id)];
  const customerReservations = displayReservations.filter((reservation) => reservation.id === "R-1001" || reservation.customer.email.toLowerCase() === effectiveUser?.email.toLowerCase());
  return (
    <div
      className={isSeller ? "pn-app pn-seller-view" : "pn-app pn-customer-view"}
    >
      <a
        className="pn-skip"
        href="#pn-main"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById("pn-main");
          main.focus();
          main.scrollIntoView({ behavior: "instant", block: "start" });
        }}
      >
        Skip to content
      </a>
      {completion.connection !== "online" && !authPages.includes(page) && page !== "splash" && <div className="pn-connection-banner" role="status"><Alert banner type={completion.connection === "offline" ? "warning" : "error"} title={completion.connection === "offline" ? "You’re offline. Displayed information may be out of date." : "Something went wrong. Try again."} description="Showing your most recently saved information" action={<><Button size="small" onClick={() => updateCompletion({connection:"online"})}>Retry connection</Button><Button size="small" onClick={() => navigate(isSeller ? "seller/drafts" : "drafts")}>View drafts</Button></>}/></div>}
      {backend.enabled && backend.loading && page !== "splash" && <div className="pn-connection-banner" role="status"><Alert banner type="info" title="Loading live Paninda data…"/></div>}
      {backend.enabled && backend.error && page !== "splash" && <div className="pn-connection-banner" role="alert"><Alert banner type="error" title="Live data is unavailable" description={backend.error} action={<Button size="small" onClick={() => backend.retry()}>Retry</Button>}/></div>}
      {page === "splash" ? (
        <SplashScreen onContinue={continueFromSplash} />
      ) : authPages.includes(page) ? (
        ["check-email", "set-password", "session"].includes(page) ? <AuthExtras page={page} navigate={navigate} completion={completion} update={updateCompletion} pendingProfile={pendingProfile} onUpdatePassword={backend.enabled ? backend.changePassword : async()=>{}}/> : page === "signup" ? (
          <SignupPage
            role={authRole}
            onRoleChange={setAuthRole}
            onNavigate={navigate}
            onSubmit={async values => {
              const result = backend.enabled ? await backend.register({...values, role: authRole}) : null;
              setPendingProfile({name:values.name,email:values.email,role:authRole});
              if (backend.enabled && !result?.session) throw new Error("Your account was created, but Paninda could not start the session. Sign in to continue.");
              navigate(authRole === "seller" ? "seller/home" : "home", {authenticated: true});
              message.success(result?.existingAccount ? "Welcome back to Paninda." : "Account created. You can verify your email later in Settings.");
            }}
          />
        ) : page === "forgot-password" ? (
          <ForgotPasswordPage onNavigate={navigate} onSubmit={backend.enabled ? backend.recover : async()=>{}} />
        ) : (
          <LoginPage
            role={authRole}
            onRoleChange={setAuthRole}
            onNavigate={navigate}
            onSubmit={completeAuth}
          />
        )
      ) : isSeller && (backend.enabled ? !user || user.accountRole !== "seller" : ["Customer", "Signed out"].includes(completion.persona)) ? (
        <main className="pn-access-page" id="pn-main" tabIndex={-1}>
          <CompletionPages page="access-denied" navigate={navigate} completion={completion} update={updateCompletion} products={customerProducts} stores={publicStores} cart={cart} onReserve={reserveProduct} user={user} seller={false} threads={[]} onSendMessage={sendChat} onPreviewShopChange={changeActiveStore}/>
        </main>
      ) : isSeller ? (
        <SellerView
          sellerUser={sellerUser}
          role={sellerRole}
          onSignOut={signOutSeller}
          section={sellerSection}
          onSectionChange={(section) => navigate(`seller/${section}`)}
          notifications={completion.notifications}
          onReadNotification={readNotification}
          onReadAllNotifications={() => readAllNotifications("seller")}
        >
          {backend.enabled && !backend.loading && !backend.sellerStores.length && sellerSection !== "add-store" && sellerSection !== "settings" ? <SellerCompletionPages page="seller/shops" navigate={navigate} completion={completion} update={updateCompletion} stores={stores} setStores={setStores} products={products} setProducts={setProducts} team={team} setTeam={setTeam} activeStoreId={activeStoreId} onStoreChange={changeActiveStore} role={sellerRole} onCommand={sellerCommand}/> : ["shops", "shop-lifecycle", "attach-product", "ownership", "payments"].includes(sellerSection) || /^(listing|identifiers|photos)\//.test(page.slice(7)) ? <SellerCompletionPages page={page} navigate={navigate} completion={completion} update={updateCompletion} stores={stores} setStores={setStores} products={products} setProducts={setProducts} team={team} setTeam={setTeam} activeStoreId={activeStoreId} onStoreChange={changeActiveStore} role={sellerRole} onCommand={backend.enabled ? sellerCommand : null}/> : ["pos", "pos-review", "pos-result", "sales", "payment-review"].includes(sellerSection) ? <SalesPages page={page} navigate={navigate} completion={completion} update={updateCompletion} products={products} stores={stores} activeStoreId={activeStoreId}/> : sellerSection === "reservation-review" ? <ReservationScenarioPages page={page} navigate={navigate} completion={completion} update={updateCompletion}/> : ["notifications", "notification-settings", "settings", "messages", "drafts", "conflict", "preview"].includes(sellerSection) ? <CompletionPages page={page} navigate={navigate} completion={completion} update={updateCompletion} products={products} stores={stores} cart={cart} onReserve={reserveProduct} user={user} seller threads={visibleThreads(conversations,chatActor)} onSendMessage={sendChat} onPreviewShopChange={changeActiveStore} emailVerification={backend.emailVerification} onRequestEmailVerification={backend.enabled ? backend.requestVerification : null}/> : <SellerWorkspace
            initialReservationId={reservationToOpen}
            onOpenReservation={id => openReservation(id, true)}
            activeStoreId={activeStoreId}
            onStoreChange={changeActiveStore}
             reservations={displayReservations.filter((reservation) => reservation.storeId === activeStoreId)}
            allReservations={displayReservations}
            paymentQR={paymentQR}
            onPaymentQRChange={setPaymentQR}
            onReservationAction={reservationAction}
            onMove={async (values, role) => {if (values.mode === "transfer" && role !== "Owner") {message.error("Only the store owner can transfer stock."); return false;} if(backend.enabled){if(values.mode==="transfer"){message.info("Cross-shop transfer is not part of the current backend milestone.");return false}const source=products.find(item=>item.id===values.productId);const delta=values.mode==="in"?values.quantity:values.mode==="out"?-values.quantity:values.quantity-source.stock;try{await backend.command("adjust_stock",{product_id:source.productId||source.catalogId,delta,reason:values.reason},source.storeId);message.success("Stock movement recorded.");return true}catch(problem){message.error(problem.message||"Stock movement failed.");return false}} return commit(moveStock(commerce, values, sellerUser.name, stores.filter(s => s.sellerId === "seller-1").map(s => s.id)));}}
            sellerName={sellerUser.name}
            role={sellerRole}
            activeSection={sellerSection}
            onSectionChange={(section) => navigate(`seller/${section}`)}
            products={products}
            setProducts={setProducts}
            stores={stores}
            setStores={setStores}
            team={team}
            setTeam={setTeam}
            history={history}
            setHistory={setHistory}
            onCommand={backend.enabled ? sellerCommand : null}
          />}
        </SellerView>
      ) : (
        <CustomerView
          page={page}
          navigate={navigate}
          user={effectiveUser}
          savedCount={saved.length}
          cartCount={cart.items.reduce((sum, i) => sum + i.quantity, 0)}
          onScan={() => {
            
            setScanOpen(true);
          }}
          notifications={completion.notifications}
          onReadNotification={readNotification}
          onReadAllNotifications={() => readAllNotifications("customer")}
        >
          {page === "checkout" ? <ReservationCheckout cart={cart} products={products} reservations={reservations} stores={publicStores} paymentQR={stores.find(s => s.id === cart.storeId)?.sellerId === "seller-1" && paymentQR?.url ? paymentQR : null} onCartChange={setCart} user={effectiveUser} onSignIn={signInToReserve} onSubmit={submitReservation} onBrowse={() => navigate("stores")} draftNote={completion.draft} onDraftNote={draft=>updateCompletion({draft})}/>
          : ["reservations", "reservation-detail"].includes(page) ? <Reservations initialId={page === "reservation-detail" ? "R-1001" : reservationToOpen} reservations={customerReservations} stores={stores} paymentQR={paymentQR} onPaymentProof={submitProof} user={effectiveUser} onSignIn={() => {setAuthRole("customer"); navigate("login");}} onAction={reservationAction} onBrowse={() => navigate("stores")}/>
          : page === "account" ? (
            <Account user={effectiveUser} onUpdateProfile={backend.enabled ? backend.changeName : async name=>setUser(current=>({...current,name}))} onSignOut={signOut} onNavigate={navigate} />
          ) : page === "home" ? <CustomerHome user={effectiveUser} products={customerProducts} stores={publicStores} reservations={customerReservations} saved={saved} cart={cart} onNavigate={navigate} onSearch={query => {setDiscoveryQuery(query); navigate("browse", {keepQuery: true});}} onScan={() => { setScanOpen(true);}} onStore={openStore} onProduct={setProductId} onReservation={id => openReservation(id)}/>
          : ["reservation-submitted", "reservation-proposal", "reservation-partial"].includes(page) ? <ReservationScenarioPages page={page} navigate={navigate} completion={completion} update={updateCompletion}/>
          : page === "purchases" || page.startsWith("receipt/") ? <SalesPages page={page} navigate={navigate} completion={completion} update={updateCompletion} products={products} stores={stores} activeStoreId={activeStoreId}/>
           : page === "code-entry" ? <CodeEntry stores={stores} products={products} navigate={navigate}/>
           : page === "photo-search" ? <PhotoSearchPreview products={customerProducts} navigate={navigate}/>
          : ["notifications", "notification-settings", "settings", "about", "messages", "drafts", "conflict", "preview", "workflow-guide", "access-denied", "not-found", "payment-proof"].includes(page) || page.startsWith("product/") ? <CompletionPages page={page} navigate={navigate} completion={completion} update={updateCompletion} products={customerProducts} stores={publicStores} cart={cart} onReserve={reserveProduct} user={effectiveUser} seller={false} threads={visibleThreads(conversations,chatActor)} onSendMessage={sendChat} paymentQR={paymentQR} onPreviewShopChange={changeActiveStore} emailVerification={backend.emailVerification} onRequestEmailVerification={backend.enabled ? backend.requestVerification : null}/>
          : storeId && !selectedStore ? <div className="pn-store-unavailable"><Empty description="This store is not available here yet."/><Button type="primary" onClick={() => navigate("stores")}>Explore stores</Button></div>
          : selectedStore ? (
            <StoreDetails
              store={selectedStore}
              reviews={reviews.filter(r => r.storeId === selectedStore.id)} user={effectiveUser}
              onReview={values => {const result = saveReview(reviews, selectedStore.id, effectiveUser, values); if (result.error) {message.error(result.error); return false;} setReviews(result.reviews); message.success("Your review has been saved."); return true;}}
              onLikeReview={id => setReviews(prev => toggleReviewLike(prev, id, effectiveUser?.email))}
              onReviewSignIn={() => {setAuthRole("customer"); navigate("login");}}
              products={customerProducts}
              saved={saved.includes(selectedStore.id)}
              onSave={toggleSave}
              onBack={() => navigate("stores")}
              onProduct={setProductId}
            />
          ) : (
            <Marketplace
              key={page + discoveryQuery}
              initialQuery={page === "browse" ? discoveryQuery : ""}
              page={page}
              products={customerProducts}
              stores={publicStores}
              saved={saved}
              onSave={toggleSave}
              onStore={openStore}
              onProduct={setProductId}
              onScan={() => { setScanOpen(true);}}
            />
          )}
        </CustomerView>
      )}
      {page !== "splash" && !authPages.includes(page) && !["checkout","reservation-detail","reservation-proposal","reservation-partial","payment-proof","preview","seller/preview","workflow-guide","code-entry","photo-search","seller/pos-review"].includes(page) && !page.startsWith("receipt/") && <MessagingWidget key={isSeller ? "seller-" + activeStoreId : "customer-" + (effectiveUser?.email || "guest")} actor={chatActor} stores={stores} threads={visibleThreads(conversations, chatActor)} reservations={displayReservations} onStart={startChat} onSend={sendChat} onRead={id => setConversations(prev => readConversation(prev, id, chatActor))} onSignIn={() => {setAuthRole("customer"); navigate("login");}}/>}
      <Drawer
        title="A closer look"
        open={!!product}
        onClose={() => setProductId(null)}
        size={440}
      >
        <>
          {product && (
            <div className="pn-product-detail">
              <ProductArt product={product} />
              <Tag>{product.category}</Tag>
              <h2>{product.name}</h2>
              <p>
                {product.brand} · {product.unit}
              </p>
              <strong className="pn-detail-price">{peso(product.price)}</strong>
              <div className="pn-detail-status">
                <CheckCircleOutlined />
                {product.stock
                  ? "Available for pickup"
                  : "Currently out of stock"}
              </div>
              <ProductQuantity key={product.id} product={product} inBag={cart.storeId === product.storeId ? cart.items.find(i => i.productId === product.id)?.quantity || 0 : 0} storeOpen={productStore.open} onAdd={reserveProduct}/>
              <Button block onClick={() => navigate(`product/${product.id}`)}>Open product page</Button>
              <Button className="pn-review-bag" block onClick={() => navigate("checkout")}>Review reservation bag ({cart.items.reduce((n, i) => n + i.quantity, 0)})</Button>
              <div className="pn-detail-store">
                <h3>Find it at</h3>
                <button onClick={() => openStore(productStore.id)}>
                  <span>
                    <ShopOutlined />
                    {productStore.name}
                    <small>
                      <EnvironmentOutlined />
                      {productStore.area}
                    </small>
                  </span>
                  <ArrowRightOutlined />
                </button>
                <Button
                  block
                  icon={
                    saved.includes(productStore.id) ? (
                      <HeartFilled />
                    ) : (
                      <HeartOutlined />
                    )
                  }
                  onClick={() => toggleSave(productStore.id)}
                >
                  {saved.includes(productStore.id)
                    ? "Remove from Saved Stores"
                    : "Save this store"}
                </Button>
              </div>
            </div>
          )}
        </>
      </Drawer>
      <Modal title="Scan a product" open={scanOpen} onCancel={() => setScanOpen(false)} footer={null} destroyOnHidden>
        {scanOpen && <ProductScanner products={customerProducts} stores={stores} onProduct={id => {setScanOpen(false); setProductId(id);}} onSearch={query => {setScanOpen(false); setDiscoveryQuery(query); navigate("browse", {keepQuery: true});}} onRecognize={backend.enabled && backend.configured.recognitionReady ? backend.scan : null}/>}
      </Modal></div>
  );
}
export default function Paninda() {
  const [mode, setMode] = useState(() => {
    try {const stored = localStorage.getItem("paninda-theme"); if (["light", "dark"].includes(stored)) return stored;} catch { /* Storage may be unavailable. */ }
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  const dark = mode === "dark";
  useLayoutEffect(() => {
    document.documentElement.dataset.pnTheme = mode;
    document.documentElement.style.colorScheme = mode;
    try {localStorage.setItem("paninda-theme", mode);} catch { /* Keep the in-session selection. */ }
  }, [mode]);
  useEffect(() => () => {
    delete document.documentElement.dataset.pnTheme;
    document.documentElement.style.removeProperty("color-scheme");
  }, []);
  return (
    <ThemeContext.Provider value={{dark, toggle: () => setMode(current => current === "dark" ? "light" : "dark")}}>
    <ConfigProvider
      theme={{
        algorithm: dark ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
        token: {
          fontFamily: "Inter, sans-serif",
          colorPrimary: dark ? "#e4e2da" : "#202723",
          colorLink: dark ? "#bccbc0" : "#246647",
          colorLinkHover: dark ? "#d5ded6" : "#174d34",
          colorLinkActive: dark ? "#aebfb2" : "#123d2a",
          colorText: dark ? "#f1f0eb" : "#202723",
          colorTextSecondary: dark ? "#b5bab5" : "#626d66",
          colorTextDescription: dark ? "#b5bab5" : "#626d66",
          colorTextPlaceholder: dark ? "#aeb5af" : "#68716c",
          colorBorder: dark ? "#363c3d" : "#dce2de",
          colorBgBase: dark ? "#151719" : "#ffffff",
          colorBgContainer: dark ? "#202426" : "#ffffff",
          colorBgElevated: dark ? "#292e30" : "#ffffff",
          borderRadius: 8,
          controlHeight: 40,
          colorSuccess: dark ? "#a9c3af" : "#246647",
          colorError: dark ? "#ffaaa0" : "#b42318",
          colorErrorText: dark ? "#ffaaa0" : "#b42318",
        },
        components: {
          Button: { primaryShadow: "none", defaultShadow: "none", primaryColor: dark ? "#181b1c" : "#ffffff" },
          Table: { headerBg: dark ? "#292e30" : "#f7f8f6", cellPaddingBlock: 16 },
          Tabs: { inkBarColor: dark ? "#d5ded6" : "#246647", itemSelectedColor: dark ? "#e4e2da" : "#246647" },
          Input: { activeShadow: "none" },
          Select: { controlItemBgActiveHover: dark ? "#3c4241" : "#deede2", optionSelectedBg: dark ? "#343c39" : "#e8f2ec", optionSelectedColor: dark ? "#f1f0eb" : "#1e3f29", optionActiveBg: dark ? "#303637" : "#f2f6f2", activeBorderColor: dark ? "#b7c7ba" : "#62866c", activeOutlineColor: "transparent" },
        },
      }}
    >
      <AntApp>
        <PanindaApp />
      </AntApp>
    </ConfigProvider>
    </ThemeContext.Provider>
  );
}
