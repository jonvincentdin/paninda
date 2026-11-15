import { useState } from "react";
import { Alert, Button, Form, Input } from "antd";
import PaymentReceipt from "./PaymentReceipt.jsx";
import LocalImageUpload from "./LocalImageUpload.jsx";
import SellerPaymentQR from "./SellerPaymentQR.jsx";
import { peso } from "../data.js";

export default function ReservationPayment({reservation: r, seller, paymentQR, onSubmit}) {
  const [receipt, setReceipt] = useState(null);
  if (["Cancelled", "Declined"].includes(r.status) && !r.receipt) return <p>This reservation is closed. No payment is due.</p>;
  if (r.method === "cash") return <p>{r.status === "Completed" ? "Cash was collected at pickup." : "Pay cash at the store when you collect your accepted reservation."}</p>;
  if (r.receipt) return <PaymentReceipt reservation={r}/>;
  if (["Cancelled", "Declined"].includes(r.status)) return <p>This reservation is closed. No payment is due.</p>;
  if (r.status === "Pending review") return <Alert type="info" showIcon title="No payment needed yet" description="Wait for the seller to accept your reservation. The payment QR and receipt form will become available after acceptance."/>;
  if (seller) return <p>The customer can now pay by QR and submit their reference number and receipt. Payment proof will appear here for your review.</p>;
  if (!paymentQR?.url) return <Alert type="warning" showIcon title="Payment QR unavailable" description="The seller needs to provide their payment QR. Contact the store before paying."/>;
  return <>
    <p className="pn-payment-instructions">Pay the confirmed amount using the seller's QR, then attach your reference number and receipt.</p>
    <div className="pn-payment-qr"><SellerPaymentQR value={paymentQR}/><strong>{paymentQR.label || "Seller payment QR"}</strong><p>Amount to pay: <strong>{peso(r.total)}</strong></p></div>
    <Form name="pn-payment-proof" layout="vertical" onFinish={values => onSubmit(r.id, {...values, receipt})}>
      <Form.Item name="reference" label="Payment reference number" rules={[{required: true, whitespace: true, message: "Enter the payment reference number."}, {max: 100}]}><Input maxLength={100} placeholder="Enter your payment reference"/></Form.Item>
      <Form.Item label="Receipt image" required help={!receipt ? "Attach the receipt from your payment." : undefined}><LocalImageUpload value={receipt} onChange={setReceipt}/></Form.Item>
      <Button type="primary" block htmlType="submit" disabled={!receipt}>Submit payment proof</Button>
    </Form>
  </>;
}
