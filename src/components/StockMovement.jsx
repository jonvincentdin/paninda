import { useState } from "react";
import { Alert, Button, Form, Input, InputNumber, Segmented, Select } from "antd";
import { availableQuantity } from "../commerce.js";
import { peso } from "../data.js";
import ProductArt from "./ProductArt.jsx";
export default function StockMovement({store, stores, products, reservations, onMove, onCancel, canTransfer, initialMode = "in"}) {
  const [mode, setMode] = useState(initialMode);
  const [form] = Form.useForm();
  const values = Form.useWatch([], form) || {};
  const source = products.find(p => p.id === values.productId);
  const destination = source && products.find(p => p.storeId === values.destinationId && (p.catalogId || p.id) === (source.catalogId || source.id));
  const quantity = values.quantity || 0;
  const nextStock = source ? mode === "in" ? source.stock + quantity : mode === "adjust" ? quantity : source.stock - quantity : 0;
  return <div className="pn-movement"><div className="pn-section-heading"><div><h2>Move stock carefully</h2><p>{store.name} · Counts and prices stay separate for each store.</p></div></div>
    <Segmented block value={mode} onChange={v => {setMode(v); form.resetFields();}} options={[{label: "Stock in", value: "in"}, {label: "Stock out", value: "out"}, {label: "Adjust", value: "adjust"}, {label: "Transfer", value: "transfer", disabled: !canTransfer}]}/>
    <Form form={form} layout="vertical" name="pn-movement" onFinish={async v => {if (await onMove({...v, mode})) form.resetFields();}}>
      <Form.Item name="productId" label="Product at source store" rules={[{required: true, message: "Choose a product."}]}><Select showSearch optionFilterProp="label" options={products.filter(p => p.storeId === store.id).map(p => ({value: p.id, label: `${p.name} · ${availableQuantity(p, reservations)} available`}))}/></Form.Item>
      {mode === "transfer" && <Form.Item name="destinationId" label="Destination store" rules={[{required: true, message: "Choose a destination store."}]}><Select options={stores.filter(s => s.id !== store.id).map(s => ({value: s.id, label: s.name}))}/></Form.Item>}
      {source && <div className="pn-movement-product"><ProductArt product={source} small/><div><strong>{source.name}</strong><p>{source.unit} · {peso(source.price)}</p><small>{source.stock} on hand · {availableQuantity(source, reservations)} available</small></div></div>}
      <Form.Item name="quantity" label={mode === "adjust" ? "New on-hand count" : "Quantity in whole sale units"} rules={[{required: true, message: "Enter a quantity."}]}><InputNumber min={mode === "adjust" ? 0 : 1} max={1000000000} precision={0} style={{width: "100%"}}/></Form.Item>
      <Form.Item name="reason" label="Movement note" rules={[{required: true, whitespace: true, message: "Add a movement note."}]}><Input maxLength={200} placeholder="e.g. Restock the other branch"/></Form.Item>
      {source && <><h3>Review before confirming</h3><dl className="pn-order-totals"><div><dt>Source stock</dt><dd>{source.stock} → {nextStock} units</dd></div>{mode === "transfer" && <><div><dt>Destination stock</dt><dd>{destination ? `${destination.stock} → ${destination.stock + quantity} units` : "Choose a matching listing"}</dd></div><div><dt>Source price</dt><dd>{peso(source.price)}</dd></div><div><dt>Destination price</dt><dd>{destination ? peso(destination.price) : "—"}</dd></div></>}</dl></>}
      {mode === "transfer" && <Alert type="info" showIcon title="Two records. One transfer." description="Only unreserved stock moves. Each store keeps its price. A matching catalog listing must exist at the destination."/>}
      <div className="pn-movement-actions"><Button type="primary" htmlType="submit">{mode === "transfer" ? "Confirm transfer" : "Record stock movement"}</Button><Button onClick={onCancel}>Back to inventory</Button></div>
    </Form>
  </div>;
}
