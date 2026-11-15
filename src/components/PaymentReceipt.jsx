import { useState } from "react";
import { Button, Image } from "antd";
import { FileImageOutlined, ExpandOutlined } from "@ant-design/icons";

export default function PaymentReceipt({reservation: r}) {
  const [open, setOpen] = useState(false);
  return <div className="pn-payment-receipt">
    <dl className="pn-payment-reference"><dt>Reference number</dt><dd>{r.reference}</dd></dl>
    <div className="pn-receipt-frame"><Image src={r.receipt.url} alt={`Payment receipt for ${r.id}`} width="100%" height={180} style={{objectFit: "contain"}} preview={{open, onOpenChange: setOpen}}/></div>
    <div className="pn-receipt-file"><FileImageOutlined/><span title={r.receipt.name}>{r.receipt.name}</span></div>
    <Button block icon={<ExpandOutlined/>} onClick={() => setOpen(true)}>View full receipt</Button>
  </div>;
}
