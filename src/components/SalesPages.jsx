import {useState} from "react";
import {Alert, App, Button, Empty, Form, Input, InputNumber, List, Modal, Result, Select, Space, Tag} from "antd";
import {DeleteOutlined, DownloadOutlined, PrinterOutlined, ShareAltOutlined} from "@ant-design/icons";
import {peso} from "../data.js";
import {samplePurchaseReceipt, sampleReceipt} from "../completion-data.js";
import {PageHead} from "./CompletionPages.jsx";

const sum = lines => lines.reduce((total,line)=>total+line.quantity*line.price,0);
const receiptText = (receipt, store) => {
  const subtotal=sum(receipt.items), total=subtotal-receipt.discount;
  return ["PANINDA RECEIPT",store?.name||"Paninda store",store?.area||"",receipt.date,`Receipt ${receipt.id}`,`Transaction ${receipt.saleId}`,receipt.cashier?`Cashier ${receipt.cashier}`:"", "",...receipt.items.map(i=>`${i.quantity} × ${i.name} @ ${peso(i.price)} = ${peso(i.quantity*i.price)}`),"",`Subtotal ${peso(subtotal)}`,`Discount ${peso(receipt.discount)}`,receipt.discountReason?`Reason ${receipt.discountReason}`:"",`Total ${peso(total)}`,`Payment ${receipt.method}`,receipt.tender!=null?`Cash received ${peso(receipt.tender)}`:"",receipt.tender!=null?`Change ${peso(receipt.tender-total)}`:""].filter(Boolean).join("\n");
};
const download = (name, text) => {const url=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};

function POS({navigate,completion,update,products,store}) {
  const [query,setQuery]=useState("");
  const [code,setCode]=useState("");
  const {message,modal}=App.useApp();
  const available=products.filter(p=>p.storeId===store?.id&&p.listed&&p.name.toLowerCase().includes(query.toLowerCase()));
  const bag=completion.saleBag;
  const add=p=>{const line=bag.find(i=>i.productId===p.id);if((line?.quantity||0)>=p.stock){message.warning("Only available stock can be added.");return}update({saleBag:line?bag.map(i=>i.productId===p.id?{...i,quantity:i.quantity+1}:i):[...bag,{productId:p.id,name:p.name,price:p.price,quantity:1}]})};
  const change=(id,quantity)=>update({saleBag:bag.map(i=>i.productId===id?{...i,quantity}:i)});
  return <div className="pn-completion"><PageHead title="Point of sale" description={`${store?.name||"Choose a store"} · Cashier workspace.`}/>
    <div className="pn-completion-grid pn-pos-grid"><section className="pn-completion-panel"><h2>Find an item</h2><Space.Compact block><Input aria-label="Search sale products" placeholder="Search products" value={query} onChange={e=>setQuery(e.target.value)} allowClear/><Input aria-label="Enter product code" placeholder="Product code" value={code} onChange={e=>setCode(e.target.value)}/><Button onClick={()=>{const p=products.find(x=>x.storeId===store?.id&&x.code.toLowerCase()===code.trim().toLowerCase());if(p){add(p);setCode("")}else message.warning("No item matches that code in this store.")}}>Find</Button></Space.Compact>
      <List dataSource={available} locale={{emptyText:<Empty description="No products match your search"/>}} renderItem={p=><List.Item actions={[<Button key="add" disabled={p.stock<1} onClick={()=>add(p)}>Add item</Button>]}><List.Item.Meta title={p.name} description={`${p.unit} · ${peso(p.price)} · ${p.stock} in stock`}/></List.Item>}/></section>
      <section className="pn-completion-panel"><h2>Sale bag</h2>{bag.length?bag.map(i=>{const p=products.find(x=>x.id===i.productId);return <div className="pn-completion-line" key={i.productId}><div><strong>{i.name}</strong><small>{peso(i.price)} each</small></div><InputNumber aria-label={`Quantity for ${i.name}`} min={1} max={p?.stock||1} precision={0} value={i.quantity} onChange={n=>n&&change(i.productId,n)}/><strong>{peso(i.price*i.quantity)}</strong><Button type="text" aria-label={`Remove ${i.name}`} icon={<DeleteOutlined/>} onClick={()=>update({saleBag:bag.filter(x=>x.productId!==i.productId)})}/></div>}) : <Empty description="Add products to start a sale"/>}<div className="pn-completion-total"><span>Subtotal</span><strong>{peso(sum(bag))}</strong></div><Space wrap><Button type="primary" disabled={!bag.length} onClick={()=>navigate("seller/pos-review")}>Review sale</Button><Button disabled={!bag.length} onClick={()=>modal.confirm({title:"Clear sale bag?",okText:"Clear bag",onOk:()=>update({saleBag:[]})})}>Clear bag</Button></Space></section></div>
  </div>;
}

function SaleReview({navigate,completion,update,products,store}) {
  const {message}=App.useApp();
  const bag=completion.saleBag, subtotal=sum(bag);
  const [discount,setDiscount]=useState(8),[reason,setReason]=useState("Courtesy discount"),[cash,setCash]=useState(200),[pending,setPending]=useState(false);
  const total=subtotal-(Number(discount)||0), stockConflict=bag.some(i=>(products.find(p=>p.id===i.productId)?.stock||0)<i.quantity);
  if(!bag.length)return <Result status="info" title="No sale to review" extra={<Button onClick={()=>navigate("seller/pos")}>Back to POS</Button>}/>;
  const finish=()=>{
    if(completion.connection!=="online"){message.error("Return online before completing a sale.");return}
    if(stockConflict||discount<0||discount>subtotal||!reason.trim()&&discount>0||cash<total){message.error("Review stock, discount, reason, and cash received.");return}
    setPending(true);
    const receipt={...sampleReceipt,items:bag.map(({name,quantity,price})=>({name,quantity,price})),discount:Number(discount)||0,discountReason:reason.trim(),tender:Number(cash)};
    update({sales:[receipt,...completion.sales.filter((item)=>item.id!==receipt.id)],saleResult:receipt,saleBag:[]});
    setPending(false);navigate("seller/pos-result");
  };
  return <div className="pn-completion"><PageHead title="Review sale" description={`${store?.name} · Check stock and payment before completing this sale.`}/>
    <div className="pn-completion-grid"><section className="pn-completion-panel"><h2>Items</h2>{bag.map(i=><div className="pn-completion-line" key={i.productId}><span>{i.quantity} × {i.name}</span><strong>{peso(i.quantity*i.price)}</strong></div>)}<div className="pn-completion-total"><span>Subtotal</span><strong>{peso(subtotal)}</strong></div>{stockConflict&&<Alert type="error" showIcon title="Stock changed" description="Return to POS and adjust your sale bag."/>}</section>
      <section className="pn-completion-panel"><h2>Discount and tender</h2><Form layout="vertical" onFinish={finish}><Form.Item label="Discount (PHP)" validateStatus={discount>subtotal?"error":""} help={discount>subtotal?"Discount cannot exceed subtotal.":null}><InputNumber min={0} max={subtotal} precision={2} style={{width:"100%"}} value={discount} onChange={n=>setDiscount(n||0)}/></Form.Item><Form.Item label="Discount reason" required validateStatus={discount>0&&!reason.trim()?"error":""}><Input value={reason} onChange={e=>setReason(e.target.value)}/></Form.Item><div className="pn-completion-total"><span>Total</span><strong>{peso(Math.max(0,total))}</strong></div><Form.Item label="Payment method"><Input value="Cash" readOnly/></Form.Item><Form.Item label="Cash received (PHP)" validateStatus={cash<total?"error":""} help={cash<total?"Cash received is less than the total.":null}><InputNumber min={0} precision={2} style={{width:"100%"}} value={cash} onChange={n=>setCash(n||0)}/></Form.Item><div className="pn-completion-total"><span>Change</span><strong>{peso(Math.max(0,cash-total))}</strong></div><Space wrap><Button type="primary" htmlType="submit" loading={pending} disabled={stockConflict||completion.connection!=="online"}>Complete sale</Button><Button onClick={()=>navigate("seller/pos")}>Back to POS</Button></Space></Form></section></div>
  </div>;
}

function SaleResult({navigate,receipt}) {
  if(!receipt)return <Result status="info" title="No recent sale" extra={<Button onClick={()=>navigate("seller/pos")}>Open POS</Button>}/>;
  return <div className="pn-completion"><Result status="success" title="Sale complete" subTitle={`${receipt.saleId} · ${receipt.id} · ${peso(sum(receipt.items)-receipt.discount)}`} extra={<Space wrap><Button type="primary" onClick={()=>navigate(`receipt/${receipt.id}`)}>View receipt</Button><Button onClick={()=>navigate("seller/pos")}>New sale</Button><Button onClick={()=>navigate("seller/sales")}>View sales</Button></Space>}/><div className="pn-completion-panel"><h2>Updated stock</h2><p>Jasmine Rice 20 → 19 · Instant Noodles 30 → 28 · Bottled Water 12 → 11</p></div><p className="pn-fine">Cash {peso(receipt.tender)} · Change {peso(receipt.tender-(sum(receipt.items)-receipt.discount))}</p></div>;
}

function SalesHistory({navigate,completion,stores,page,activeStoreId}) {
  const [search,setSearch]=useState(""),[status,setStatus]=useState("All"),[date,setDate]=useState("All dates"),[payment,setPayment]=useState("All methods");
  const id=page.startsWith("seller/sales/")?page.split("/")[2]:null;
  const detail=completion.sales.find(s=>s.saleId===id&&s.storeId===activeStoreId);
  if(id)return detail?<div className="pn-completion"><PageHead title={`Sale ${detail.saleId}`} description={`${detail.date} · ${stores.find(s=>s.id===detail.storeId)?.name}`}/><div className="pn-completion-panel"><Tag color="green">Completed</Tag>{detail.items.map(i=><div className="pn-completion-line" key={i.name}><span>{i.quantity} × {i.name}</span><strong>{peso(i.quantity*i.price)}</strong></div>)}<div className="pn-completion-total"><span>Total</span><strong>{peso(sum(detail.items)-detail.discount)}</strong></div><p>Cashier: {detail.cashier} · Discount reason: {detail.discountReason||"None"}</p><Button type="primary" onClick={()=>navigate(`receipt/${detail.id}`)}>View receipt</Button></div></div>:<Result status="404" title="This sale is unavailable" extra={<Button onClick={()=>navigate("seller/sales")}>Sales history</Button>}/>;
  const rows=completion.sales.filter(s=>s.storeId===activeStoreId&&`${s.saleId} ${s.id}`.toLowerCase().includes(search.toLowerCase())&&(status==="All"||status==="Completed")&&(date==="All dates"||s.date.includes(date))&&(payment==="All methods"||s.method===payment));
  return <div className="pn-completion"><PageHead title="Sales history" description="Cash sales and receipts."/><div className="pn-completion-toolbar"><Input aria-label="Search sales" placeholder="Search sale or receipt ID" value={search} onChange={e=>setSearch(e.target.value)} allowClear/><Select aria-label="Sale date" value={date} onChange={setDate} options={["All dates","6 Nov 2026","7 Nov 2026"].map(value=>({label:value,value}))} style={{minWidth:150}}/><Select aria-label="Payment method" value={payment} onChange={setPayment} options={["All methods","Cash"].map(value=>({label:value,value}))} style={{minWidth:150}}/><Select aria-label="Sale status" value={status} onChange={setStatus} options={["All","Completed"].map(value=>({label:value,value}))} style={{minWidth:180}}/></div>{rows.length?<List dataSource={rows} renderItem={s=><List.Item actions={[<Button key="view" onClick={()=>navigate(`seller/sales/${s.saleId}`)}>View sale</Button>]}><List.Item.Meta title={`${s.saleId} · ${peso(sum(s.items)-s.discount)}`} description={`${s.date} · ${s.method} · Completed`}/></List.Item>}/>:<Empty description="No sales match these filters"/>}</div>;
}

function Receipt({page,navigate,completion,stores}) {
  const {message}=App.useApp();
  const [shareError,setShareError]=useState("");
  const id=page.split("/")[1];
  const receipt=[...completion.sales,samplePurchaseReceipt].find(r=>r.id===id);
  if(!receipt)return <Result status="404" title="This receipt is unavailable" extra={<Button onClick={()=>navigate("purchases")}>Purchase history</Button>}/>;
  const store=stores.find(s=>s.id===receipt.storeId), subtotal=sum(receipt.items), total=subtotal-receipt.discount;
  const text=receiptText(receipt,store);
  const share=async()=>{try{if(!navigator.share)throw new Error("Sharing is unavailable here.");await navigator.share({title:`Receipt ${id}`,text});setShareError("")}catch(error){if(error.name!=="AbortError"){setShareError("Sharing is unavailable. Download the receipt or copy the text below.");message.info("Use the download or selectable receipt text.")}}};
  return <div className="pn-completion pn-receipt-page"><PageHead title={`Receipt ${receipt.id}`} description="Itemized transaction record."/><div className="pn-receipt-paper"><Tag color="green">Completed</Tag><h2>{store?.name}</h2><p>{store?.area} · {receipt.date}</p><p>Transaction {receipt.saleId}{receipt.cashier&&` · Cashier ${receipt.cashier}`}</p><div className="pn-receipt-items">{receipt.items.map(i=><div className="pn-completion-line" key={i.name}><span>{i.quantity} × {i.name}<small>{peso(i.price)} each</small></span><strong>{peso(i.quantity*i.price)}</strong></div>)}</div><div className="pn-completion-line"><span>Subtotal</span><strong>{peso(subtotal)}</strong></div><div className="pn-completion-line"><span>Discount</span><strong>−{peso(receipt.discount)}</strong></div><div className="pn-completion-total"><span>Total</span><strong>{peso(total)}</strong></div><div className="pn-completion-line"><span>Payment</span><strong>{receipt.method}</strong></div>{receipt.tender!=null&&<><div className="pn-completion-line"><span>Cash received</span><strong>{peso(receipt.tender)}</strong></div><div className="pn-completion-line"><span>Change</span><strong>{peso(receipt.tender-total)}</strong></div></>}</div>
    <Space wrap className="pn-completion-actions"><Button icon={<DownloadOutlined/>} onClick={()=>download(`${id}.txt`,text)}>Download receipt</Button><Button icon={<PrinterOutlined/>} onClick={()=>window.print()}>Print receipt</Button><Button icon={<ShareAltOutlined/>} onClick={share}>Share receipt</Button></Space>{shareError&&<Alert type="info" title={shareError} style={{marginTop:16}}/>}<Input.TextArea aria-label="Selectable receipt text" readOnly value={text} autoSize={{minRows:4,maxRows:8}} className="pn-receipt-copy"/>
  </div>;
}

function Purchases({navigate}) {return <div className="pn-completion"><PageHead title="Purchase history" description="Alex Reyes · completed pickup records."/><List dataSource={[samplePurchaseReceipt]} renderItem={r=><List.Item actions={[<Button key="receipt" onClick={()=>navigate(`receipt/${r.id}`)}>View receipt</Button>]}><List.Item.Meta title={`${r.saleId} · ${peso(sum(r.items))}`} description={`Santos Corner Store · ${r.date} · Cash at pickup`}/></List.Item>}/></div>}

function PaymentReview({completion,update,navigate}) {
  const [note,setNote]=useState("");
  const decide=(next)=>Modal.confirm({title:next==="verified"?"Verify this payment proof?":"Reject this payment proof?",content:"Compare the amount, reference, and receipt with your payment record.",okText:next==="verified"?"Verify payment":"Reject proof",okButtonProps:next==="rejected"?{danger:true}:{},onOk:()=>update({proofState:next,proofNote:note.trim()})});
  return <div className="pn-completion"><PageHead title="Review payment proof" description="Santos Corner Store · R-1001 · compare the customer’s claim with your payment record."/><div className="pn-completion-grid"><section className="pn-completion-panel"><h2>Submitted proof</h2><p>Expected amount {peso(181)} · Paid amount {peso(181)}</p><p>Reference: {completion.proofReference||"REF-1001"}</p>{completion.proofImage?<img className="pn-completion-proof-image" src={completion.proofImage} alt="Customer-submitted receipt"/>:<Tag color="gold">Under review</Tag>}<Alert type="info" showIcon title="Check your payment record" description="Compare the amount, reference, and receipt before making a decision."/></section><section className="pn-completion-panel"><h2>Decision</h2><p>Status: {completion.proofState==="verified"?"Verified":completion.proofState==="rejected"?"Rejected":completion.proofState}</p><Input.TextArea aria-label="Decision note" rows={3} placeholder="Add a review note" value={note} onChange={e=>setNote(e.target.value)}/><Space wrap><Button type="primary" onClick={()=>decide("verified")}>Verify payment</Button><Button danger onClick={()=>{if(!note.trim()){Modal.warning({title:"Add a rejection note"});return}decide("rejected")}}>Reject proof</Button><Button onClick={()=>navigate("seller/reservations")}>Store reservations</Button></Space></section></div></div>;
}

export default function SalesPages({page,navigate,completion,update,products,stores,activeStoreId}) {
  const store=stores.find(s=>s.id===activeStoreId);
  if(page==="seller/pos")return <POS navigate={navigate} completion={completion} update={update} products={products} store={store}/>;
  if(page==="seller/pos-review")return <SaleReview navigate={navigate} completion={completion} update={update} products={products} store={store}/>;
  if(page==="seller/pos-result")return <SaleResult navigate={navigate} receipt={completion.saleResult}/>;
  if(page==="seller/sales"||page.startsWith("seller/sales/"))return <SalesHistory navigate={navigate} completion={completion} stores={stores} page={page} activeStoreId={activeStoreId}/>;
  if(page==="purchases")return <Purchases navigate={navigate}/>;
  if(page.startsWith("receipt/"))return <Receipt page={page} navigate={navigate} completion={completion} stores={stores}/>;
  return <PaymentReview completion={completion} update={update} navigate={navigate}/>;
}
