import { useState } from "react";
import { Alert, App, Button, Collapse, Empty, Input, Segmented, Space, Tag, Timeline } from "antd";
import { ArrowLeftOutlined, CheckCircleOutlined, FileTextOutlined } from "@ant-design/icons";
import ReservationPayment from "./ReservationPayment.jsx";
import { peso } from "../data.js";
import { activeReservation } from "../commerce.js";
export default function Reservations({reservations, stores, seller = false, onAction, onBrowse, user, onSignIn, canManage = true, paymentQR, onPaymentProof, initialId}) {
  const [selected, setSelected] = useState(initialId || null);
  const [filter, setFilter] = useState("Active");
  const [query, setQuery] = useState("");
  const {modal} = App.useApp();
  const Heading = seller ? "h2" : "h1";
  const reservation = reservations.find(r => r.id === selected);
  const confirm = (action, r) => modal.confirm({title: {complete: "Complete this pickup?", decline: "Decline this reservation?", cancel: "Cancel this reservation?", verify: "Mark payment proof verified?"}[action], content: action === "complete" ? `Confirm the items were collected${r.method === "cash" ? " and cash was received" : ""}. The reservation will be completed and inventory updated.` : action === "verify" ? "Review the reference and receipt first. Confirm that the receipt, reference number and amount match your payment records." : r.receipt ? "Any payment discrepancy must be reconciled with the customer. Arrange any refund directly with the customer." : "The stock hold will be released.", okText: "Confirm", onOk: () => onAction(r.id, action)});
  if (!seller && !user) return <div className="pn-empty-page"><h1>Your reservations</h1><Empty description="Sign in to start a store reservation and follow its progress."/><Button type="primary" onClick={onSignIn}>Sign in to view reservations</Button></div>;
  if (reservation) {
    const r = reservation, store = stores.find(s => s.id === r.storeId);
    return <div className="pn-reservation-detail"><Button type="text" icon={<ArrowLeftOutlined />} onClick={() => setSelected(null)}>All reservations</Button>
      <div className="pn-section-heading"><div><Heading>{r.status === "Completed" ? "Your pickup receipt" : "Reservation details"}</Heading><p>{r.id} · {r.createdAt}</p></div><Tag color={r.status === "Completed" ? "green" : "default"}>{r.status}</Tag></div>
      {["Accepted", "Completed"].includes(r.status) && <div className="pn-reservation-state" role="status"><CheckCircleOutlined/><div><strong>{r.status === "Completed" ? "Pickup completed" : "Accepted by the store"}</strong><p>{r.status === "Completed" ? "Your items have been collected. Your payment details and receipt are saved below." : r.method === "qr" && r.paymentStatus === "Awaiting payment" ? "Your items are confirmed. Complete your QR payment below." : "Your items are confirmed. Follow the payment and pickup status below."}</p></div></div>}
      <div className="pn-checkout-grid"><section><h2>{store?.name}</h2><p>{store?.area} · {store?.hours}</p><p><strong>Customer:</strong> {r.customer.name}</p>{r.pickupWindow&&<p><strong>Preferred pickup:</strong> {r.pickupWindow}</p>}
        <div className="pn-reservation-lines">{r.items.map(i => <div key={i.productId}><span><strong>{i.name}</strong><small>{i.quantity} × {peso(i.price)} · {i.unit}</small></span><strong>{peso(i.price * i.quantity)}</strong></div>)}</div>
        <dl className="pn-order-totals"><div className="pn-total"><dt>{r.status === "Completed" ? "Total collected" : "Total requested"}</dt><dd>{peso(r.total)}</dd></div></dl>
        {r.note && <div className="pn-reservation-note"><h3>Note to the store</h3><p>{r.note}</p></div>}
        <Collapse ghost className="pn-reservation-activity" items={[{key: "activity", label: `Reservation activity (${r.updates.length})`, children: <Timeline items={r.updates.map((title, i) => ({key: i, content: title}))}/>}]}/>
      </section><section className="pn-checkout-payment"><h2>{r.method === "cash" ? "Cash at pickup" : "QR payment"}</h2><Tag color={r.paymentStatus.startsWith("Verified") ? "green" : "gold"}>{r.paymentStatus}</Tag>
        <ReservationPayment key={r.id} reservation={r} seller={seller} paymentQR={paymentQR} onSubmit={onPaymentProof}/>
        {seller && canManage && activeReservation(r) && <Space wrap className="pn-reservation-actions">
          {r.method === "qr" && r.paymentStatus === "Awaiting verification" && <Button onClick={() => confirm("verify", r)}>Verify payment proof</Button>}
          {r.status === "Pending review" && <Button type="primary" onClick={() => onAction(r.id, "accept")}>Accept reservation</Button>}
          {r.status === "Accepted" && <Button type="primary" onClick={() => onAction(r.id, "ready")}>Mark ready for pickup</Button>}
          {r.status === "Ready for pickup" && <Button type="primary" disabled={r.method === "qr" && r.paymentStatus !== "Verified"} onClick={() => confirm("complete", r)}>Complete pickup</Button>}
          {r.status !== "Ready for pickup" && <Button danger onClick={() => confirm("decline", r)}>Decline reservation</Button>}
        </Space>}
        {!seller && r.status === "Pending review" && !r.receipt && <Button danger onClick={() => confirm("cancel", r)}>Cancel reservation</Button>}
        {!seller && r.status === "Ready for pickup" && <Alert type="success" showIcon title="Ready at the store" description={`Collect your items from ${store?.name}. Show reservation ${r.id} at pickup.`}/>}
      </section></div></div>;
  }
  const visible = reservations.filter(r => (filter === "All" || (filter === "Active" ? activeReservation(r) : !activeReservation(r))) && `${r.id} ${r.customer.name}`.toLowerCase().includes(query.toLowerCase()));
  return <div className="pn-reservations"><div className="pn-section-heading"><div><Heading>{seller ? "Store reservations" : "Your reservations"}</Heading><p>{seller ? "Review requests, payment proof, and pickups for this store." : "From your neighborhood store to your hands. Follow each pickup here."}</p></div>{!seller && <Button onClick={onBrowse}>Browse stores</Button>}</div>
    <div className="pn-reservation-toolbar"><Segmented aria-label="Filter reservations" value={filter} onChange={setFilter} options={["Active", "History", "All"]}/><Input aria-label="Search reservations" placeholder="Search reservation ID or customer" value={query} onChange={e => setQuery(e.target.value)} allowClear/></div>
    {!visible.length ? <Empty description={reservations.length ? "No reservations match this view." : "No reservations yet. Requests for this store will appear here."}/> : <div className="pn-reservation-list">{visible.map(r => <button className="pn-reservation-row" key={r.id} onClick={() => setSelected(r.id)}><span className="pn-reservation-symbol"><FileTextOutlined/></span><span><strong>{seller ? r.customer.name : stores.find(s => s.id === r.storeId)?.name}</strong><small>{r.id} · {r.items.reduce((n, i) => n + i.quantity, 0)} units · {r.method === "cash" ? "Cash at pickup" : "QR payment"}</small></span><span><strong>{peso(r.total)}</strong><Tag color={r.status === "Ready for pickup" ? "green" : "default"}>{r.status}</Tag></span><span aria-hidden="true">→</span></button>)}</div>}
  </div>;
}
