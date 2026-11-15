// All transactions operate on in-memory demo data. No payment is processed.
export const activeReservation = (r) => !["Completed", "Cancelled", "Declined"].includes(r.status);
export const heldQuantity = (reservations, productId) => reservations.filter(activeReservation).reduce((sum, r) => sum + r.items.filter(i => i.productId === productId).reduce((n, i) => n + i.quantity, 0), 0);
export const availableQuantity = (product, reservations) => Math.max(0, product.stock - heldQuantity(reservations, product.id));
export const totalOf = (items) => items.reduce((sum, i) => sum + Math.round(i.price * 100) * i.quantity, 0) / 100;
export function createReservation(state, request, stores) {
  const store = stores.find(s => s.id === request.storeId);
  if (!store?.open) return {error: "This store is closed. Choose an open store."};
  if (!request.items.length) return {error: "Add at least one item."};
  if (!["cash", "qr"].includes(request.method) || new Set(request.items.map(i => i.productId)).size !== request.items.length) return {error: "Review your payment method and reservation items."};
  const items = [];
  for (const line of request.items) {
    const product = state.products.find(p => p.id === line.productId);
    if (!product?.listed || product.storeId !== store.id || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > availableQuantity(product, state.reservations)) return {error: "Availability changed. Review the quantities in your bag."};
    items.push({productId: product.id, name: product.name, unit: product.unit, price: product.price, quantity: line.quantity});
  }
  const reservation = {...request, reference: null, receipt: null, items, total: totalOf(items), id: `PN-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, status: "Pending review", paymentStatus: request.method === "qr" ? "Awaiting seller acceptance" : "Pay at pickup", createdAt: new Date().toLocaleString("en-PH"), updates: ["Reservation submitted. The store will check your items. No payment is due before acceptance."]};
  return {state: {...state, reservations: [reservation, ...state.reservations]}, reservation};
}
export function updateReservation(state, id, action, actor) {
  const r = state.reservations.find(r => r.id === id);
  if (!r || !activeReservation(r)) return {error: "This reservation is already closed."};
  const allowed = {accept: r.status === "Pending review", ready: r.status === "Accepted", complete: r.status === "Ready for pickup" && (r.method === "cash" || r.paymentStatus === "Verified"), cancel: r.status === "Pending review" && !r.receipt, decline: r.status !== "Ready for pickup", verify: r.method === "qr" && ["Accepted", "Ready for pickup"].includes(r.status) && !!r.receipt && r.paymentStatus === "Awaiting verification"};
  if (!allowed[action]) return {error: "That action is not available for this reservation."};
  const statuses = {accept: "Accepted", ready: "Ready for pickup", complete: "Completed", cancel: "Cancelled", decline: "Declined"};
  const notes = {accept: r.method === "qr" ? "Store accepted the requested items. You can now pay by QR and submit your receipt." : "Store accepted the requested items. Pay cash when you collect.", ready: "Your reservation is ready. Visit the store to collect it.", complete: "Pickup completed. A pickup receipt is available.", cancel: "Customer cancelled the request. Stock holds released.", decline: r.receipt ? "Store declined the request. Any payment discrepancy needs reconciliation with the store; contact the store to arrange any refund." : "Store declined the request. No payment is due. Stock holds released.", verify: "Seller reviewed the reference and receipt and marked payment proof verified."};
  let products = state.products, history = state.history;
  if (action === "complete") {
    if (r.items.some(i => (products.find(p => p.id === i.productId)?.stock ?? 0) < i.quantity)) return {error: "Stock needs review before pickup can be completed."};
    products = products.map(p => {const line = r.items.find(i => i.productId === p.id); return line ? {...p, stock: p.stock - line.quantity} : p;});
    history = [...r.items.map((i, index) => ({id: `${id}-${index}`, storeId: r.storeId, product: i.name, delta: -i.quantity, quantity: products.find(p => p.id === i.productId).stock, reason: `Reservation pickup · ${id}`, actor, date: "Just now"})), ...history];
  }
  const updated = {...r, status: statuses[action] || r.status, paymentStatus: action === "verify" ? "Verified" : action === "accept" && r.method === "qr" ? "Awaiting payment" : ["cancel", "decline"].includes(action) && !r.receipt ? "No payment due" : action === "complete" && r.method === "cash" ? "Cash collected" : r.paymentStatus, updates: [...r.updates, notes[action]]};
  return {state: {...state, products, history, reservations: state.reservations.map(x => x.id === id ? updated : x)}};
}
export function submitPaymentProof(state, id, proof, customerEmail) {
  const r = state.reservations.find(r => r.id === id);
  if (!r || !customerEmail || r.customer.email.toLowerCase() !== customerEmail.toLowerCase()) return {error: "Open your own reservation to submit payment proof."};
  if (r.method !== "qr" || !["Accepted", "Ready for pickup"].includes(r.status) || r.paymentStatus !== "Awaiting payment") return {error: "Payment is available only after the seller accepts your reservation."};
  if (!proof.reference?.trim() || proof.reference.trim().length > 100 || !proof.receipt?.url) return {error: "Add the payment reference number and a receipt image."};
  const updated = {...r, reference: proof.reference.trim(), receipt: proof.receipt, paymentStatus: "Awaiting verification", updates: [...r.updates, "Customer submitted the payment reference and receipt for seller verification."]};
  return {state: {...state, reservations: state.reservations.map(item => item.id === id ? updated : item)}};
}
export function moveStock(state, values, actor, managedStoreIds) {
  const source = state.products.find(p => p.id === values.productId);
  const quantity = values.quantity;
  if (!source || !managedStoreIds.includes(source.storeId) || !Number.isInteger(quantity) || quantity < (values.mode === "adjust" ? 0 : 1) || quantity > 1000000000 || !values.reason?.trim()) return {error: "Choose a product, whole quantity, and movement note."};
  const delta = values.mode === "in" ? quantity : values.mode === "adjust" ? quantity - source.stock : -quantity;
  if (!delta) return {error: "Enter a different stock count."};
  if (source.stock + delta < heldQuantity(state.reservations, source.id)) return {error: "That stock is held for reservations. Only available units can move."};
  if (source.stock + delta > 1000000000) return {error: "Stock cannot exceed 1,000,000,000 units."};
  let destination;
  if (values.mode === "transfer") {
    if (values.destinationId === source.storeId || !managedStoreIds.includes(values.destinationId)) return {error: "Choose a different store you manage."};
    destination = state.products.find(p => p.storeId === values.destinationId && (p.catalogId || p.id) === (source.catalogId || source.id));
    if (!destination) return {error: "This product needs a matching listing at the destination store."};
    if (destination.unit.trim().toLowerCase() !== source.unit.trim().toLowerCase() || destination.name.trim().toLowerCase() !== source.name.trim().toLowerCase()) return {error: "Product names and sale units must match between stores before transferring."};
    if (destination.stock + quantity > 1000000000) return {error: "Destination stock would exceed the maximum."};
  }
  const id = `MV-${Date.now()}`;
  const products = state.products.map(p => p.id === source.id ? {...p, stock: p.stock + delta} : p.id === destination?.id ? {...p, stock: p.stock + quantity} : p);
  const entry = (p, change) => ({id: `${id}-${p.id}`, transferId: destination ? id : undefined, storeId: p.storeId, product: p.name, delta: change, quantity: p.stock + change, reason: `${values.mode === "transfer" ? "Transfer · " + id + " · " : ""}${values.reason.trim()}`, actor, date: "Just now"});
  return {state: {...state, products, history: [entry(source, delta), ...(destination ? [entry(destination, quantity)] : []), ...state.history]}};
}
