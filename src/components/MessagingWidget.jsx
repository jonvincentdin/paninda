import { useEffect, useRef, useState } from "react";
import { Avatar, Badge, Button, Empty, Input } from "antd";
import { ArrowLeftOutlined, CloseOutlined, MessageOutlined, PlusOutlined, SearchOutlined, SendOutlined, ShopOutlined } from "@ant-design/icons";
import { emailKey, unreadCount } from "../messaging.js";

export default function MessagingWidget({actor, stores, threads, reservations, onStart, onSend, onRead, onSignIn}) {
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [creating, setCreating] = useState(false);
  const [query, setQuery] = useState("");
  const [drafts, setDrafts] = useState({});
  const launcher = useRef(null);
  const root = useRef(null);
  const panel = useRef(null);
  const composer = useRef(null);
  const messages = useRef(null);
  const seller = actor.role === "seller";
  const thread = threads.find(t => t.id === selectedId);
  const store = stores.find(s => s.id === (thread?.storeId || actor.storeId));
  const signedIn = seller || !!actor.email;
  const unread = threads.reduce((n, t) => n + unreadCount(t, actor.role), 0);
  const draft = drafts[selectedId] || "";
  const time = value => new Intl.DateTimeFormat("en-PH", {hour: "numeric", minute: "2-digit"}).format(new Date(value));
  const initials = name => name.split(/\s+/).map(n => n[0]).join("").slice(0, 2).toUpperCase();
  useEffect(() => {if (open) panel.current?.focus({preventScroll: true});}, [open]);
  useEffect(() => {if (open && selectedId) composer.current?.focus({preventScroll: true});}, [open, selectedId]);
  useEffect(() => {if (messages.current) messages.current.scrollTop = messages.current.scrollHeight;}, [open, selectedId, thread?.messages.length]);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!open || !viewport) return;
    const update = () => {
      if (!root.current) return;
      const inset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      root.current.style.setProperty("--pn-chat-keyboard-inset", `${inset}px`);
      root.current.style.setProperty("--pn-chat-visible-height", `${viewport.height}px`);
      root.current.dataset.keyboard = inset > 100 ? "true" : "false";
    };
    update(); viewport.addEventListener("resize", update); viewport.addEventListener("scroll", update);
    const element = root.current;
    return () => {viewport.removeEventListener("resize", update); viewport.removeEventListener("scroll", update); if (element) element.dataset.keyboard = "false";};
  }, [open]);
  const close = () => {if (root.current) root.current.dataset.keyboard = "false"; setOpen(false); launcher.current?.focus({preventScroll: true});};
  const select = id => {setSelectedId(id); setCreating(false); setQuery(""); onRead(id);};
  const start = (storeId, customer) => {const id = onStart(storeId, customer); if (id) select(id);};
  const send = () => {if (thread && draft.trim() && onSend(thread.id, draft)) setDrafts(prev => ({...prev, [thread.id]: ""}));};
  const customers = [...new Map(reservations.filter(r => r.storeId === actor.storeId).map(r => [emailKey(r.customer.email), r.customer])).values()];
  const contacts = (seller ? customers : stores).filter(item => `${item.name} ${item.email || item.area || ""}`.toLowerCase().includes(query.toLowerCase()));
  const list = threads.filter(t => `${stores.find(s => s.id === t.storeId)?.name} ${t.customer.name} ${t.messages.at(-1)?.text || ""}`.toLowerCase().includes(query.toLowerCase()));
  const title = thread ? seller ? thread.customer.name : store?.name : creating ? seller ? "Message a customer" : "Message a store" : "Messages";
  return <div ref={root} className="pn-messaging">
    {open && <section ref={panel} tabIndex={-1} id="pn-message-panel" className="pn-message-panel" role="dialog" aria-modal="false" aria-labelledby="pn-message-title" onKeyDown={event => {if (event.key === "Escape") {event.stopPropagation(); close();}}}>
      <header className="pn-message-header">{(thread || creating) && <Button type="text" aria-label="Back to conversations" icon={<ArrowLeftOutlined/>} onClick={() => {setSelectedId(null); setCreating(false); setQuery("");}}/>}<div><h2 id="pn-message-title">{title}</h2><p>{thread ? seller ? `${store?.name} · ${thread.customer.email}` : "Store team" : seller ? store?.name : "Your neighborhood conversations"}</p></div><Button type="text" aria-label="Close messages" icon={<CloseOutlined/>} onClick={close}/></header>
      {!signedIn ? <div className="pn-message-empty"><MessageOutlined/><h3>A direct line to your store.</h3><p>Sign in to ask about products, reservations, and pickups.</p><Button type="primary" onClick={onSignIn}>Sign in to message</Button></div> : thread ? <>
        <div ref={messages} className="pn-message-log" role="log" aria-label="Conversation messages" aria-live="polite" aria-relevant="additions text">{!thread.messages.length && <div className="pn-conversation-intro"><ShopOutlined/><strong>{store?.name}</strong><p>Ask a question or share a pickup update to start this conversation.</p></div>}{thread.messages.map(m => <div key={m.id} className={m.sender === actor.role ? "pn-chat-message own" : "pn-chat-message"}><span>{m.sender === actor.role ? "You" : seller ? thread.customer.name : store?.name}</span><p>{m.text}</p><time dateTime={m.createdAt}>{time(m.createdAt)}</time></div>)}</div>
        <form className="pn-message-composer" onSubmit={event => {event.preventDefault(); send();}}><Input.TextArea ref={composer} aria-label="Message" placeholder="Write a message…" value={draft} onChange={event => setDrafts(prev => ({...prev, [thread.id]: event.target.value}))} maxLength={2000} rows={2} onKeyDown={event => {if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {event.preventDefault(); send();}}}/><div><span>{draft.length}/2,000 · Shift+Enter for a new line</span><Button type="primary" htmlType="submit" aria-label="Send message" disabled={!draft.trim()} icon={<SendOutlined/>}/></div></form>
      </> : <><div className="pn-message-toolbar"><Input aria-label={creating ? "Search message contacts" : "Search conversations"} prefix={<SearchOutlined/>} placeholder={creating ? "Search by name" : "Search conversations"} value={query} onChange={event => setQuery(event.target.value)} allowClear/>{!creating && <Button aria-label="New conversation" icon={<PlusOutlined/>} onClick={() => {setCreating(true); setQuery("");}}/>}</div>
        <div className="pn-message-threads">{creating ? contacts.length ? contacts.map(contact => <button key={seller ? contact.email : contact.id} className="pn-message-thread" onClick={() => start(seller ? actor.storeId : contact.id, seller ? contact : {name: actor.name, email: actor.email})}><Avatar>{seller ? initials(contact.name) : contact.initials}</Avatar><span><strong>{contact.name}</strong><small>{seller ? contact.email : contact.area}</small></span><PlusOutlined/></button>) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={seller ? "Customers with reservations at this store will appear here." : "No stores match that name."}/> : list.length ? list.map(t => <button key={t.id} className="pn-message-thread" onClick={() => select(t.id)}><Avatar>{seller ? initials(t.customer.name) : stores.find(s => s.id === t.storeId)?.initials}</Avatar><span><strong>{seller ? t.customer.name : stores.find(s => s.id === t.storeId)?.name}</strong><small>{t.messages.at(-1)?.text || "Start a conversation"}</small></span><Badge count={unreadCount(t, actor.role)} size="small"/></button>) : <div className="pn-message-empty"><Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={query ? "No matching conversations." : seller ? "No messages for this store yet." : "Your conversations with stores will appear here."}/>{!query && <Button type="primary" onClick={() => setCreating(true)}>{seller ? "Message a customer" : "Message a store"}</Button>}</div>}</div></>}
    </section>}
    <Badge count={unread} overflowCount={99} offset={[-4, 4]}><Button ref={launcher} type="primary" shape="circle" className="pn-message-launcher" aria-label={open ? "Hide messages" : unread ? `Open messages, ${unread} unread` : "Open messages"} aria-expanded={open} aria-controls="pn-message-panel" icon={open ? <CloseOutlined/> : <MessageOutlined/>} onClick={() => {if (open) close(); else {setOpen(true); if (selectedId) onRead(selectedId);}}}/></Badge>
  </div>;
}
