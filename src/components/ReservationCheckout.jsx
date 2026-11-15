import { useState } from "react";
import { Alert, Button, Empty, Form, Input, InputNumber, Radio, Select, Space } from "antd";
import { ArrowLeftOutlined, DeleteOutlined, ShopOutlined } from "@ant-design/icons";
import ProductArt from "./ProductArt.jsx";
import { availableQuantity, totalOf } from "../commerce.js";
import { peso } from "../data.js";
export default function ReservationCheckout({cart, products, stores, reservations, paymentQR, onCartChange, user, onSignIn, onSubmit, onBrowse, draftNote, onDraftNote}) {
  const [method, setMethod] = useState("cash");
  const store = stores.find(s => s.id === cart.storeId);
  const lines = cart.items.map(i => ({...products.find(p => p.id === i.productId), ...i}));
  const total = totalOf(lines);
  const unavailable = lines.some(p => !p.listed || p.quantity > availableQuantity(p, reservations));
  if (!lines.length) return <div className="pn-empty-page"><h1>Your reservation bag</h1><Empty description="Choose products from one store to start a reservation."/><Button type="primary" onClick={onBrowse}>Browse stores</Button></div>;
  const update = (id, quantity) => onCartChange({...cart, items: cart.items.map(i => i.productId === id ? {...i, quantity: quantity || 1} : i)});
  return <div className="pn-commerce-page">
    <Button type="text" icon={<ArrowLeftOutlined />} onClick={onBrowse}>Keep browsing this store</Button>
    <div className="pn-section-heading"><div><h1>Review your reservation</h1><p>One store. Your everyday essentials, set aside for pickup.</p></div></div>
    <div className="pn-checkout-grid"><section className="pn-checkout-items" aria-label="Reservation items">
      <h2><ShopOutlined /> {store?.name}</h2><p>{store?.area} · Store pickup · {store?.hours}</p>
      {lines.map(p => <div className="pn-bag-line" key={p.productId}>
        <ProductArt product={p} small/><div><h3>{p.name}</h3><p>{p.unit} · {peso(p.price)} each</p><small>{availableQuantity(p, reservations)} available</small></div>
        <div className="pn-bag-quantity"><InputNumber aria-label={`Quantity for ${p.name}`} min={1} max={availableQuantity(p, reservations)} precision={0} value={p.quantity} onChange={n => update(p.productId, n)}/><strong>{peso(p.price * p.quantity)}</strong></div>
        <Button type="text" aria-label={`Remove ${p.name}`} icon={<DeleteOutlined />} onClick={() => onCartChange({...cart, items: cart.items.filter(i => i.productId !== p.productId)})}/>
      </div>)}
      <p className="pn-fine">A reservation contains items from one store. Other stores need a separate reservation.</p>
    </section><section className="pn-checkout-payment" aria-label="Reservation payment">
      <h2>Choose how to pay after acceptance</h2>
      <Radio.Group className="pn-payment-options" value={method} onChange={e => setMethod(e.target.value)}>
        <Radio value="cash"><strong>Cash at the store</strong><span>Visit the store and pay when you collect.</span></Radio>
        <Radio value="qr" disabled={!paymentQR}><strong>QR payment</strong><span>{paymentQR ? "Pay after the seller accepts your reservation." : "Seller has not provided a QR image. Choose cash."}</span></Radio>
      </Radio.Group>
      <Form name="pn-reserve" layout="vertical" initialValues={{note:draftNote,pickupWindow:"6 Nov 2026, 5:00–6:00 PM"}} onValuesChange={changed=>changed.note!==undefined&&onDraftNote?.(changed.note)} onFinish={v => onSubmit({...v, method})}>
        {unavailable && <Alert type="warning" showIcon title="Availability has changed" description="Reduce or remove unavailable items before submitting your reservation."/>}
        <Form.Item label="Contact name"><Input value={user?.name||"Sign in to continue"} readOnly/></Form.Item>
        <Form.Item label="Account email"><Input value={user?.email||"Sign in to continue"} readOnly/></Form.Item>
        <Form.Item name="pickupWindow" label="Preferred pickup window" rules={[{required:true,message:"Choose a pickup window."}]}><Select placeholder="Choose a time" options={["6 Nov 2026, 5:00–6:00 PM","6 Nov 2026, 6:00–7:00 PM","7 Nov 2026, 10:00–11:00 AM"].map(value=>({value,label:value}))}/></Form.Item>
        <Form.Item name="note" label="Note to the store (optional)"><Input.TextArea rows={3} maxLength={300} showCount placeholder="Let the store know when you plan to collect."/></Form.Item>
        <dl className="pn-order-totals"><div><dt>Items</dt><dd>{peso(total)}</dd></div><div><dt>Reservation fee</dt><dd>{peso(0)}</dd></div><div className="pn-total"><dt>Total requested</dt><dd>{peso(total)}</dd></div></dl>
        <Alert showIcon type="info" title="The store confirms availability" description="No payment is needed to submit your reservation. Pay by QR after acceptance, or pay cash when you collect."/>
        <Space direction="vertical" style={{width: "100%"}}>{user ? <Button type="primary" block htmlType="submit" disabled={unavailable || !store?.open}>Submit {method === "cash" ? "cash" : "QR"} reservation</Button> : <Button type="primary" block onClick={onSignIn}>Sign in to reserve</Button>}</Space>
      </Form>
    </section></div>
  </div>;
}
