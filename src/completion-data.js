export const sampleReceipt = {
  id: "RCPT-2001", saleId: "S-2001", storeId: "s1", date: "6 Nov 2026, 2:30 PM",
  cashier: "Jamie Cruz", method: "Cash", items: [
    {name: "Jasmine Rice", quantity: 1, price: 58},
    {name: "Instant Noodles", quantity: 2, price: 15},
    {name: "Bottled Water", quantity: 1, price: 20},
  ], discount: 8, discountReason: "Courtesy discount", tender: 200,
};

export const samplePurchaseReceipt = {
  id: "RCPT-1001", saleId: "R-1001", storeId: "s1", date: "6 Nov 2026, 5:42 PM",
  method: "Cash at pickup", items: [
    {name: "Jasmine Rice", quantity: 2, price: 58},
    {name: "Instant Noodles", quantity: 3, price: 15},
    {name: "Bottled Water", quantity: 1, price: 20},
  ], discount: 0, tender: null,
};

export const sampleReservation = (status = "Pending review") => ({
  id: "R-1001",
  storeId: "s1",
  customer: { name: "Alex Reyes", email: "alex@paninda.ph" },
  status,
  method: "cash",
  paymentStatus: status === "Completed" ? "Cash collected" : "Cash at pickup",
  pickupWindow: "6 Nov 2026, 5:00–6:00 PM",
  note: "Please keep the packs sealed.",
  createdAt: "6 Nov 2026, 10:00 AM",
  total: 181,
  receipt: null,
  items: [
    { productId: "p1", name: "Jasmine Rice", unit: "1 kg pack", price: 58, quantity: 2 },
    { productId: "p9", name: "Instant Noodles", unit: "55 g pack", price: 15, quantity: 3 },
    { productId: "p10", name: "Bottled Water", unit: "500 mL bottle", price: 20, quantity: 1 },
  ],
  updates: [
    "Reservation submitted. The store is reviewing the requested items.",
    status === "Pending review" ? "Waiting for the store." : `Status updated: ${status}.`,
  ],
});

export const initialCompletion = {
  persona: "Owner", selectedPreviewShop: "s1", selectedRecord: "R-1001", reservationScenario: "Pending review", connection: "online", permission: "Unsupported", lifecycle: {},
  identifiers: {}, photos: {}, offerings: {},
  saleBag: [
    { productId: "p1", name: "Jasmine Rice", quantity: 1, price: 58 },
    { productId: "p9", name: "Instant Noodles", quantity: 2, price: 15 },
    { productId: "p10", name: "Bottled Water", quantity: 1, price: 20 },
  ],
  sales: [sampleReceipt],
  notifications: [
    {id: "n1", title: "Reservation R-1001 needs your response", detail: "Review the requested items and pickup window.", destination: "reservation-proposal", role: "customer", read: false, time: "Today, 9:10 AM"},
    {id: "n2", title: "Reservation R-1001 is ready for pickup", detail: "Visit Santos Corner Store during opening hours.", destination: "reservations", role: "customer", read: false, time: "6 Nov 2026, 4:20 PM"},
    {id: "n3", title: "Receipt RCPT-1001 is available", detail: "Open your itemized pickup record.", destination: "receipt/RCPT-1001", role: "customer", read: true, time: "6 Nov 2026, 5:42 PM"},
    {id: "n4", title: "A reservation needs store review", detail: "Open the selected store’s reservation queue.", destination: "seller/reservations", role: "seller", read: false, time: "Today, 8:45 AM"},
  ],
  preferences: {reservations: true, receipts: true, inventory: true},
  draft: "Please keep the packs sealed.", pendingStock: false, proposalDecision: null, partialDecision: null,
  checkoutResult: false, saleResult: sampleReceipt, proofState: "awaiting", proofReference: "", proofImage: "", proofFileName: "", proofNote: "", receiptShareError: "",
};

export const pageIndex = [
  ["A01", "Welcome", "splash"], ["A02", "Sign in", "login"], ["A03", "Create account", "signup"],
  ["A04", "Check email", "check-email"], ["A05", "Forgot password", "forgot-password"], ["A06", "Set new password", "set-password"],
  ["A07", "Session", "session"], ["A08", "Account", "account"], ["A09", "Settings", "settings"], ["A10", "About", "about"],
  ["C01", "Customer home", "home"], ["C02", "Browse products", "browse"], ["C03", "Store directory", "stores"],
  ["C04", "Store details", "stores/s1"], ["C05", "Product details", "product/p1"], ["C06", "Saved Stores", "saved"],
  ["C07", "Product photo search", "photo-search"], ["C08", "Store/product code entry", "code-entry"],
  ["S01", "Seller home", "seller/home"], ["S02", "Your shops", "seller/shops"], ["S03", "Create shop", "seller/add-store"],
  ["S04", "Shop details", "seller/details"], ["S05", "Shop lifecycle", "seller/shop-lifecycle"],
  ["S06", "Inventory", "seller/inventory"], ["S07", "Catalog editor", "seller/catalog-editor"],
  ["S08", "Attach catalog product", "seller/attach-product"], ["S09", "Shop listing", "seller/listing/p1"],
  ["S10", "Product identifiers", "seller/identifiers/p7"], ["S11", "Reference photos", "seller/photos/p7"],
  ["S12", "Stock adjustment", "seller/stock-adjustment"], ["S13", "Stock history", "seller/history"],
  ["S14", "Team", "seller/team"], ["S15", "Ownership transfer", "seller/ownership"],
  ["S16", "Store sharing QR", "seller/store-qr"], ["S17", "Cross-shop transfer", "seller/cross-shop-transfer"],
  ["R01", "Reservation bag", "checkout"], ["R02", "Reservation checkout", "checkout"],
  ["R03", "Submission result", "reservation-submitted"], ["R04", "Customer reservations", "reservations"],
  ["R05", "Reservation details", "reservation-detail"], ["R06", "Alternative proposal", "reservation-proposal"],
  ["R07", "Partial fulfillment", "reservation-partial"], ["R08", "Cancellation", "reservation-detail"],
  ["R09", "Seller queue", "seller/reservations"], ["R10", "Seller review", "seller/reservation-review"],
  ["P01", "Seller payment QR", "seller/payments"], ["P02", "Customer payment", "payment-proof"],
  ["P03", "Proof review", "seller/payment-review"],
  ["T01", "Point of sale", "seller/pos"], ["T02", "Review sale", "seller/pos-review"],
  ["T03", "Sale result", "seller/pos-result"], ["T04", "Sales history", "seller/sales"],
  ["T05", "Purchase history", "purchases"], ["T06", "Itemized receipt", "receipt/RCPT-2001"],
  ["T07", "Receipt export", "receipt/RCPT-2001"],
  ["N01", "Notifications", "notifications"], ["N02", "Notification preferences", "notification-settings"],
  ["N03", "Connection state", "settings"], ["N04", "Drafts", "drafts"], ["N05", "Conflict", "conflict"],
  ["X01", "Messages", "messages"], ["X02", "Store reviews", "stores/s1"],
  ["G01", "Not found", "not-found"], ["G02", "Access denied", "access-denied"],
  ["G03", "Feedback states", "preview"], ["G04", "Page index", "preview"], ["G05", "Responsive views", "preview"],
];
