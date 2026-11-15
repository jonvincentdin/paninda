import { useState } from "react";
import { Button, InputNumber } from "antd";
import { MinusOutlined, PlusOutlined } from "@ant-design/icons";
import { peso } from "../data.js";

export default function ProductQuantity({ product, inBag, storeOpen, onAdd }) {
  const [quantity, setQuantity] = useState(1);
  const remaining = Math.max(0, product.stock - inBag);
  const valid = Number.isInteger(quantity) && quantity >= 1 && quantity <= remaining;
  const disabled = !storeOpen || remaining === 0;
  return (
    <section className="pn-product-purchase" aria-label="Choose reservation quantity">
      <div className="pn-quantity-heading">
        <label htmlFor="pn-product-quantity">Quantity</label>
        <span>{remaining} available{inBag > 0 ? ` · ${inBag} in your bag` : ""}</span>
      </div>
      <div className="pn-quantity-row">
        <div className="pn-quantity-stepper">
          <Button aria-label="Decrease quantity" icon={<MinusOutlined />} disabled={disabled || !quantity || quantity <= 1} onClick={() => setQuantity(n => Math.max(1, n - 1))}/>
          <InputNumber id="pn-product-quantity" aria-label={`Quantity of ${product.name}`} controls={false} min={1} max={Math.max(1, remaining)} precision={0} value={remaining ? quantity : 0} disabled={disabled} onChange={setQuantity} onInput={text => setQuantity(text.trim() ? Number(text) : null)}/>
          <Button aria-label="Increase quantity" icon={<PlusOutlined />} disabled={disabled || (quantity || 0) >= remaining} onClick={() => setQuantity(n => Math.min(remaining, (n || 0) + 1))}/>
        </div>
        <div className="pn-quantity-total" aria-live="polite"><span>Item total</span><strong>{peso(valid ? Math.round(product.price * 100) * quantity / 100 : 0)}</strong></div>
      </div>
      <p className="pn-quantity-unit">Sold per {product.unit} · {peso(product.price)} each</p>
      {!disabled && !valid && <p className="pn-quantity-error" role="alert">Choose a whole quantity from 1 to {remaining}.</p>}
      <Button type="primary" block disabled={disabled || !valid} onClick={() => onAdd(product, quantity)}>
        {!storeOpen ? "Store closed" : !product.stock ? "Out of stock" : !remaining ? "All available items are in your bag" : "Add to reservation"}
      </Button>
    </section>
  );
}
