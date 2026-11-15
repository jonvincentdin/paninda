export const emailKey = email => (email || "").trim().toLowerCase();
export const conversationId = (storeId, email) => `${storeId}:${emailKey(email)}`;
export const canReadThread = (thread, actor) => actor.role === "seller"
  ? thread.storeId === actor.storeId && !!actor.managedStoreIds?.includes(thread.storeId)
  : actor.role === "customer" && !!actor.email && emailKey(thread.customer.email) === emailKey(actor.email);
export const visibleThreads = (threads, actor) => threads.filter(t => canReadThread(t, actor));
export const unreadCount = (thread, role) => thread.messages.filter(m => m.sender !== role && !m.readBy.includes(role)).length;

export function startConversation(threads, store, customer) {
  if (!store || !customer?.email || !customer?.name) return {error: "Choose a store and customer account."};
  const id = conversationId(store.id, customer.email);
  if (threads.some(t => t.id === id)) return {threads, id};
  return {threads: [{id, storeId: store.id, customer: {name: customer.name, email: emailKey(customer.email)}, messages: []}, ...threads], id};
}
export function sendMessage(threads, id, text, actor) {
  const thread = threads.find(t => t.id === id);
  if (!thread || !canReadThread(thread, actor)) return {error: "Open a conversation for this account and store."};
  const content = typeof text === "string" ? text.trim() : "";
  if (!content || content.length > 2000) return {error: "Write a message between 1 and 2,000 characters."};
  const message = {id: crypto.randomUUID(), sender: actor.role, text: content, createdAt: new Date().toISOString(), readBy: [actor.role]};
  const updated = {...thread, messages: [...thread.messages, message]};
  return {threads: [updated, ...threads.filter(t => t.id !== id)]};
}
export function readConversation(threads, id, actor) {
  const thread = threads.find(t => t.id === id);
  if (!thread || !canReadThread(thread, actor) || !unreadCount(thread, actor.role)) return threads;
  return threads.map(t => t.id === id ? {...t, messages: t.messages.map(m => m.readBy.includes(actor.role) ? m : {...m, readBy: [...m.readBy, actor.role]})} : t);
}
