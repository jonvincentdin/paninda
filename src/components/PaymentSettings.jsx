import {useState} from "react";
import {App, Button, Form, Input, Space, Tag} from "antd";
import {CheckCircleOutlined, QrcodeOutlined, ShopOutlined} from "@ant-design/icons";
import LocalImageUpload from "./LocalImageUpload.jsx";
import SellerPaymentQR from "./SellerPaymentQR.jsx";
export default function PaymentSettings({value, onChange, stores, disabled}) {
  const {message, modal} = App.useApp();
  const [draft, setDraft] = useState(value || null);
  const [reading, setReading] = useState(false);
  const [revision, setRevision] = useState(0);
  const [form] = Form.useForm();
  const reset = next => {setDraft(next); form.setFieldsValue({label: next?.label || ""}); setRevision(v => v + 1);};
  return <div className="pn-payment-settings">
    <div className="pn-payment-intro"><div><h2>Your payment QR</h2><p>Give customers one familiar way to pay after you accept their reservation.</p></div><Tag icon={value?.url ? <CheckCircleOutlined/> : <QrcodeOutlined/>} color={value?.url ? "green" : "default"}>{value?.url ? "QR payment enabled" : "Cash pickup available"}</Tag></div>
    <div className="pn-payment-editor-grid">
      <div className="pn-payment-preview"><div className="pn-payment-preview-label"><QrcodeOutlined/><span>Customer payment view</span></div>{draft?.url ? <><div className="pn-payment-preview-image"><SellerPaymentQR value={draft}/></div><strong>{draft.label || "Your payment account"}</strong><p>Scan using your payment app</p></> : <div className="pn-payment-empty"><QrcodeOutlined/><h3>Add your payment QR</h3><p>Upload a clear image with the full code visible.</p></div>}<span className="pn-payment-preview-note">Payment opens after seller acceptance</span></div>
      <div className="pn-payment-controls"><h3>Payment account</h3><p>Use the account name customers should check before paying.</p><Form form={form} name="pn-payment-settings" layout="vertical" initialValues={{label: value?.label || ""}} disabled={disabled} onFinish={({label}) => {if (!draft?.url) {message.error("Add a payment QR image before saving."); return;} const next = {...draft, label: label.trim()}; onChange(next); reset(next); message.success("Payment QR updated for all your stores.");}}>
        <Form.Item name="label" label="Account name" rules={[{required: true, whitespace: true, message: "Enter the payment account name."}]}><Input maxLength={80} placeholder="e.g. Santos Store Payments" onChange={e => setDraft(prev => ({...prev, label: e.target.value}))}/></Form.Item>
        <div className="pn-payment-upload"><h4>QR image</h4><LocalImageUpload key={revision} disabled={disabled} label="Upload payment QR" value={draft?.url ? draft : null} showPreview={false} onReadingChange={setReading} onChange={image => setDraft(prev => image ? {...image, label: prev?.label || ""} : null)}/></div>
        <Space wrap><Button type="primary" htmlType="submit" disabled={disabled || reading}>Save payment QR</Button><Button disabled={disabled || reading} onClick={() => reset(value || null)}>Discard changes</Button></Space>
      </Form><div className="pn-payment-store-scope"><h3>Shared across your stores</h3><p>Updating this QR updates every store below. Cash remains available at pickup.</p><ul>{stores.map(store => <li key={store.id}><ShopOutlined/>{store.name}</li>)}</ul></div>
      {value?.url && <Button type="text" danger disabled={disabled || reading} onClick={() => modal.confirm({title: "Remove payment QR?", content: "QR payment will be unavailable across your stores. Customers can still choose cash at pickup.", okText: "Remove QR", okType: "danger", onOk: () => {onChange(null); reset(null); message.success("Payment QR removed.");}})}>Remove payment QR</Button>}
      </div>
    </div>
  </div>;
}
