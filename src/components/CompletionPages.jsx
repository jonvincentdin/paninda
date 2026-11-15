import {useState} from "react";
import {Alert, App, Button, Empty, Form, Input, List, Result, Select, Space, Switch, Tag, Tabs} from "antd";
import {ArrowLeftOutlined, ArrowRightOutlined, BellOutlined, SearchOutlined} from "@ant-design/icons";
import AuthLayout from "./AuthLayout.jsx";
import ProductArt from "./ProductArt.jsx";
import ProductQuantity from "./ProductQuantity.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import {pageIndex} from "../completion-data.js";
import {peso} from "../data.js";

export function PageHead({title, description, actions}) {
  return <div className="pn-section-heading pn-completion-heading"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{actions && <Space wrap>{actions}</Space>}</div>;
}

export function AuthExtras({page, navigate, completion, pendingProfile, onUpdatePassword}) {
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  if (page === "check-email") {
    return <AuthLayout title="Check your email" description="Use the confirmation link to finish creating your account." onNavigate={navigate}>
      <Result status="info" title="Confirmation sent" subTitle={`We sent instructions to ${pendingProfile?.email || "your email address"}.`}/>
      <Button type="primary" onClick={() => navigate("login")}>Back to sign in</Button>
    </AuthLayout>;
  }
  if (page === "set-password") return <AuthLayout title="Set a new password." description="Choose a secure password for your account." onNavigate={navigate}>
    {passwordSaved ? <Result status="success" title="Password updated" extra={<Button type="primary" onClick={() => navigate("login")}>Back to sign in</Button>}/> : completion.resetState === "expired" || completion.resetState === "invalid" ? <Result status="warning" title={completion.resetState === "expired" ? "Recovery link expired" : "Recovery link is invalid"} extra={<Button onClick={() => navigate("forgot-password")}>Request another link</Button>}/> : <Form layout="vertical" onFinish={async values=>{setPasswordLoading(true);setPasswordError("");try{await onUpdatePassword(values.password);setPasswordSaved(true)}catch(problem){setPasswordError(problem.message||"Password update failed.")}finally{setPasswordLoading(false)}}}>
      {passwordError&&<Alert type="error" showIcon title="Could not update password" description={passwordError}/>}
      <Form.Item name="password" label="New password" rules={[{required:true,message:"Enter a new password."},{min:12,message:"Use at least 12 characters."}]}><Input.Password autoComplete="new-password"/></Form.Item>
      <Form.Item name="confirm" label="Confirm new password" dependencies={["password"]} rules={[{required:true,message:"Confirm your password."},({getFieldValue})=>({validator:(_,value)=>value===getFieldValue("password")?Promise.resolve():Promise.reject(new Error("Your passwords must match."))})]}><Input.Password autoComplete="new-password"/></Form.Item>
      <Button type="primary" htmlType="submit" block loading={passwordLoading}>{passwordLoading?"Saving password…":"Save new password"}</Button>
    </Form>}
  </AuthLayout>;
  return <AuthLayout title="Your session has expired." description="Sign in again to continue where you left off." onNavigate={navigate}>
    <Alert type="warning" showIcon title="Session expired" description="Your draft is still available."/>
    <Space wrap className="pn-completion-actions"><Button type="primary" onClick={() => navigate("login")}>Sign in again</Button><Button onClick={() => navigate("home")}>Continue browsing</Button></Space>
  </AuthLayout>;
}

function EmailVerificationSettings({user,emailVerification,onRequest,navigate}) {
  const status=emailVerification?.status||"idle";
  if(!user) return <section className="pn-completion-panel"><Tag>Signed out</Tag><h2>Email verification</h2><p>Sign in to verify your email address. Verification is optional and does not block account access.</p><Button type="primary" onClick={()=>navigate("login")}>Sign in</Button></section>;
  if(user.emailVerified==null&&!onRequest) return <section className="pn-completion-panel"><Tag>Preview</Tag><h2>Email verification</h2><p>Verification status is available when the Paninda backend is connected.</p></section>;
  if(user.emailVerified) return <section className="pn-completion-panel"><Tag color="green">Verified</Tag><h2>Email verification</h2><p><strong>{user.email}</strong> has been verified for this Paninda account.</p>{user.emailVerifiedAt&&<small>Verified {new Intl.DateTimeFormat("en-PH",{dateStyle:"medium",timeStyle:"short"}).format(new Date(user.emailVerifiedAt))}</small>}</section>;
  return <section className="pn-completion-panel"><h2>Email verification</h2><Alert type="warning" showIcon title="Your email needs to be verified" description="Your account is active. Verify your email later to confirm you can receive account messages."/><p>Verification is optional. You can continue using Paninda and verify <strong>{user.email}</strong> whenever you are ready.</p>
    {status==="sent"&&<Alert type="success" showIcon title="Verification link sent" description="Open the newest link in your email on this device. The link expires after one hour."/>}
    {status==="checking"&&<Alert type="info" showIcon title="Checking your verification link…"/>}
    {status==="verified"&&<Alert type="success" showIcon title="Email verified"/>}
    {status==="error"&&<Alert type="error" showIcon title="Email could not be verified" description={emailVerification.error}/>}
    <Button type="primary" loading={status==="sending"} disabled={!onRequest||status==="checking"} onClick={()=>onRequest?.().catch(()=>{})}>{status==="sending"?"Sending link…":status==="sent"?"Send a new link":"Send verification link"}</Button>
  </section>;
}

function SettingsPage({navigate,user,emailVerification,onRequestEmailVerification}) {
  return <div className="pn-completion"><PageHead title="Settings" description="Manage the way Paninda looks and keeps you informed."/>
    <div className="pn-completion-grid"><EmailVerificationSettings user={user} emailVerification={emailVerification} onRequest={onRequestEmailVerification} navigate={navigate}/><section className="pn-completion-panel"><h2>Appearance</h2><p>Switch between light and dark mode.</p><ThemeToggle/></section>
      <section className="pn-completion-panel"><h2>Notifications</h2><p>Choose which updates you receive.</p><Button onClick={() => navigate("notification-settings")}>Notification preferences <ArrowRightOutlined/></Button></section>
      <section className="pn-completion-panel"><h2>About</h2><p>Learn more about shopping and selling with Paninda.</p><Button onClick={()=>navigate("about")}>About Paninda</Button></section></div>
  </div>;
}

function NotificationsPage({navigate, completion, update, seller}) {
  const [filter,setFilter]=useState("All");
  const items=completion.notifications.filter(n=>n.role===(seller?"seller":"customer")&&(filter==="All"||!n.read));
  return <div className="pn-completion"><PageHead title="Notifications" description="Updates for your current view and selected store." actions={<Button onClick={()=>navigate("notification-settings")}>Preferences</Button>}/>
    <Tabs activeKey={filter} onChange={setFilter} items={[{key:"All",label:"All"},{key:"Unread",label:"Unread"}]}/>
    {items.length?<List className="pn-completion-list" dataSource={items} renderItem={n=><List.Item actions={[<Button key="open" onClick={()=>{update({notifications:completion.notifications.map(x=>x.id===n.id?{...x,read:true}:x)});navigate(n.destination)}}>Open</Button>,!n.read&&<Button key="read" type="link" onClick={()=>update({notifications:completion.notifications.map(x=>x.id===n.id?{...x,read:true}:x)})}>Mark as read</Button>]}><List.Item.Meta avatar={<BellOutlined/>} title={<Space>{n.title}{!n.read&&<Tag color="green">Unread</Tag>}</Space>} description={<>{n.detail}<br/>{n.time}</>}/></List.Item>}/>:<Empty description="You’re all caught up"/>}
    <Button onClick={()=>update({notifications:completion.notifications.map(n=>n.role===(seller?"seller":"customer")?{...n,read:true}:n)})}>Mark all as read</Button>
  </div>;
}

function PreferencesPage({completion,update}) {
  const {message}=App.useApp();
  const entries=[["reservations","Reservation updates"],["receipts","Purchase receipts"],["inventory","Inventory alerts"]];
  return <div className="pn-completion"><PageHead title="Notification preferences" description="Choose the updates you want to receive."/>
    <div className="pn-completion-panel">{entries.map(([key,label])=><div className="pn-completion-setting" key={key}><span>{label}</span><Switch aria-label={label} checked={completion.preferences[key]} onChange={checked=>update({preferences:{...completion.preferences,[key]:checked}})}/></div>)}
      <Button type="primary" onClick={()=>message.success("Notification preferences saved.")}>Save preferences</Button>
    </div>
  </div>;
}

function DraftsPage({navigate,completion,update}) {
  const {modal}=App.useApp();
  return <div className="pn-completion"><PageHead title="Drafts and pending changes" description="A draft has not been submitted."/>
    <div className="pn-completion-grid"><section className="pn-completion-panel"><Tag>Draft</Tag><h2>Checkout note</h2><Input.TextArea aria-label="Checkout draft" rows={4} value={completion.draft} onChange={e=>update({draft:e.target.value})} placeholder="Add a note to your reservation"/><Space wrap><Button onClick={()=>navigate("checkout")}>Resume checkout</Button><Button danger onClick={()=>modal.confirm({title:"Discard this draft?",content:"Your saved note will be cleared.",okText:"Discard draft",okButtonProps:{danger:true},onOk:()=>update({draft:""})})}>Discard draft</Button></Space></section>
      <section className="pn-completion-panel"><Tag color="gold">Awaiting confirmation</Tag><h2>Stock adjustment</h2><p>{completion.pendingStock?"A change needs confirmation. Retry the same change before making another edit.":"No stock change is awaiting confirmation."}</p><Space wrap><Button disabled={!completion.pendingStock} onClick={()=>update({pendingStock:false})}>Retry change</Button><Button onClick={()=>navigate("seller/movement")}>Open stock movement</Button></Space></section></div>
  </div>;
}

function ConflictPage({navigate,completion,update}) {
  const {modal,message}=App.useApp();
  const copyText=completion.draft||"Jasmine Rice · Stock 20 · Price ₱58.00";
  const copy=async()=>{try{await navigator.clipboard.writeText(copyText);message.success("Draft text copied.")}catch{message.info("Clipboard access is unavailable. Select the draft text below to copy it.")}};
  return <div className="pn-completion"><PageHead title="This record changed" description="Compare your draft with the latest values before continuing."/>
    <div className="pn-completion-grid"><section className="pn-completion-panel"><h2>Your draft</h2><p>Jasmine Rice · Stock 20 · Price {peso(58)}</p><small>Edited 6 Nov 2026, 9:30 AM</small></section><section className="pn-completion-panel"><h2>Latest record</h2><p>Jasmine Rice · Stock 18 · Price {peso(58)}</p><small>Updated 6 Nov 2026, 9:34 AM</small></section></div>
    <Input.TextArea aria-label="Selectable draft text" readOnly value={copyText} autoSize={{minRows:2,maxRows:4}}/><Space wrap className="pn-completion-actions"><Button type="primary" onClick={()=>navigate("seller/inventory")}>Review latest data</Button><Button onClick={copy}>Copy draft text</Button><Button danger onClick={()=>modal.confirm({title:"Discard your draft?",content:"The latest record will remain unchanged.",okText:"Discard draft",okButtonProps:{danger:true},onOk:()=>{update({draft:""});navigate("drafts")}})}>Discard draft</Button></Space>
  </div>;
}

function PaymentProofPage({completion,update,navigate}) {
  const {message}=App.useApp();
  const [reference,setReference]=useState(completion.proofReference||"REF-1001");
  const [claimed,setClaimed]=useState("181.00");
  const [file,setFile]=useState(null);
  const status=completion.proofState;
  const submit=()=>{if(!reference.trim()||!file){message.error("Add the payment reference and receipt image.");return}if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>5*1024*1024){message.error("Choose a PNG, JPG, or WebP image up to 5 MB.");return}update({proofState:"under review",proofReference:reference.trim(),proofFileName:file.name,proofImage:URL.createObjectURL(file),proofNote:""});message.success("Payment proof submitted for review.")};
  const mismatch=Number(claimed)!==181;
  return <div className="pn-completion"><PageHead title="Payment instructions and proof" description="R-1001 · Santos Corner Store · Expected amount ₱181.00"/>
    <div className="pn-completion-grid"><section className="pn-completion-panel"><h2>Payment QR</h2><div className="pn-payment-qr" role="img" aria-label="Payment QR"><strong>Santos Corner Store</strong><span>PAYMENT QR</span></div><strong>Expected amount: {peso(181)}</strong><p>Pay the exact amount and keep your reference number for verification.</p></section>
      <section className="pn-completion-panel"><h2>Payment proof</h2><Tag color={status==="verified"?"green":status==="rejected"?"red":"gold"}>{status==="verified"?"Verified":status==="rejected"?"Rejected":status}</Tag>{status==="rejected"&&<Alert type="error" showIcon title="Proof needs correction" description={completion.proofNote||"Check the amount, reference, and image, then resubmit."}/>}<label htmlFor="pn-payment-claimed">Paid amount (PHP)</label><Input id="pn-payment-claimed" value={claimed} onChange={e=>setClaimed(e.target.value)} inputMode="decimal"/>{mismatch&&<Alert type="warning" showIcon title="Amount mismatch" description={`Expected ₱181.00; entered ₱${claimed || "0.00"}. Correct the amount before review.`}/>}<label htmlFor="pn-payment-reference">Payment reference</label><Input id="pn-payment-reference" value={reference} onChange={e=>setReference(e.target.value)} maxLength={80} disabled={status==="verified"}/><label htmlFor="pn-payment-image">Receipt image</label><input id="pn-payment-image" type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>setFile(e.target.files?.[0]||null)} disabled={status==="verified"}/>{file&&<small>{file.name}</small>}{completion.proofImage&&<img className="pn-completion-proof-image" src={completion.proofImage} alt="Submitted receipt"/>}<Space wrap><Button type="primary" disabled={mismatch||status==="verified"||status==="under review"} onClick={submit}>{status==="rejected"?"Resubmit proof":"Submit for review"}</Button><Button onClick={()=>navigate("reservations")}>Your reservations</Button></Space></section></div>
  </div>;
}

function ProductPage({id,products,stores,navigate,onReserve,cart}) {
  const product=products.find(p=>p.id===id);
  if(!product) return <Result status="404" title="This item is unavailable" subTitle="The product link does not match this catalog." extra={<Button onClick={()=>navigate("browse")}>Browse products</Button>}/>;
  const offers=products.filter(p=>p.name.toLowerCase()===product.name.toLowerCase()&&stores.some(s=>s.id===p.storeId&&s.lifecycle!=="archived"&&s.lifecycle!=="draft"));
  return <div className="pn-completion"><Button type="text" icon={<ArrowLeftOutlined/>} onClick={()=>navigate("browse")}>Back to Browse</Button><div className="pn-completion-product"><ProductArt product={product}/><div><Tag>{product.category}</Tag><h1>{product.name}</h1><p>{product.description || `${product.brand} · ${product.unit}`}</p><p><strong>Sale unit:</strong> {product.unit}</p><p><strong>Product codes:</strong> {product.code} · {product.barcode}</p><strong>{peso(product.price)}</strong><p>Choose a store offer and quantity for your reservation.</p></div></div>
    <h2>Available at these stores</h2><div className="pn-completion-grid">{offers.map(p=><section className="pn-completion-panel" key={p.id}><h3>{stores.find(s=>s.id===p.storeId)?.name}</h3><p>{peso(p.price)} · {p.stock>0?`${p.stock} available`:"Currently unavailable"}</p><ProductQuantity product={p} inBag={cart.storeId===p.storeId?cart.items.find(i=>i.productId===p.id)?.quantity||0:0} storeOpen={stores.find(s=>s.id===p.storeId)?.open} onAdd={onReserve}/><Button type="link" onClick={()=>navigate(`stores/${p.storeId}`)}>View store</Button></section>)}</div>
  </div>;
}

function PreviewIndex({navigate,completion,update,onPreviewShopChange}) {
  const [query,setQuery]=useState("");
  const [state,setState]=useState("Ready");
  const matches=pageIndex.filter(([id,title,path])=>`${id} ${title} ${path}`.toLowerCase().includes(query.toLowerCase()));
  const stateLabel = (id) => id === "C08" ? "manual, camera, denied, unsupported, invalid, no match, one or multiple matches" : id.startsWith("R") ? "pending, proposed, accepted, ready, completed, declined, cancelled" : id.startsWith("P") ? "missing, submitted, under review, rejected, verified, amount mismatch" : id.startsWith("G") ? "loading, empty, error, retry, unavailable, success" : "ready, loading, empty, error, unavailable";
  return <div className="pn-completion"><PageHead title="Frontend page index" description="Open all 67 requested pages, panels, and scenario snapshots directly." actions={<><Button onClick={()=>navigate("workflow-guide")}>Open workflow guide</Button><Button onClick={()=>window.location.reload()}>Reset preview data</Button></>}/>
    <div className="pn-completion-toolbar"><Input aria-label="Search pages" prefix={<SearchOutlined/>} placeholder="Search ID, page, or route" value={query} onChange={e=>setQuery(e.target.value)} allowClear/><Select aria-label="Preview persona" style={{minWidth:180}} value={completion.persona} onChange={persona=>update({persona})} options={["Customer","Owner","Manager","Staff","Signed out","First shop"].map(value=>({label:value,value}))}/><Select aria-label="Preview shop" value={completion.selectedPreviewShop} onChange={selectedPreviewShop=>{update({selectedPreviewShop});onPreviewShopChange?.(selectedPreviewShop)}} options={[{value:"s1",label:"Shop A · Santos Corner Store"},{value:"s2",label:"Shop B · Garden Mart"},{value:"s3",label:"Shop C · Archived"}]}/><Select aria-label="Preview record" value={completion.selectedRecord} onChange={selectedRecord=>update({selectedRecord})} options={["R-1001","S-2001","RCPT-2001","RCPT-1001"].map(value=>({value,label:value}))}/><Select aria-label="Reservation scenario" value={completion.reservationScenario} onChange={reservationScenario=>update({reservationScenario})} options={["Pending review","Changes proposed","Accepted","Ready for pickup","Completed","Declined","Cancelled"].map(value=>({value,label:value}))}/></div>
    <div className="pn-completion-panel"><h2>Feedback states</h2><Select aria-label="Preview feedback state" value={state} onChange={setState} style={{minWidth:180}} options={["Ready","Loading","Empty","Error","Success","Unavailable"].map(value=>({label:value,value}))}/>{state==="Loading"?<Alert showIcon type="info" title="Loading…" description="The view is preparing its sample data."/>:state==="Empty"?<Empty description="No items here yet"/>:state==="Error"?<Alert showIcon type="error" title="Something went wrong. Try again." action={<Button size="small" onClick={()=>setState("Ready")}>Retry</Button>}/>:state==="Success"?<Alert showIcon type="success" title="Preview change saved"/>:state==="Unavailable"?<Alert showIcon type="warning" title="This item is unavailable" description="Return to a list and choose another record."/>:<p>Select a state to review its feedback pattern.</p>}</div>
    <div className="pn-completion-index">{matches.map(([id,title,path])=><button key={id} onClick={()=>navigate(path.startsWith("seller/")&&["Customer","Signed out"].includes(completion.persona)?"access-denied":path)}><Tag>{id}</Tag><span>{title}</span><small>/{path}<br/>States: {stateLabel(id)}</small><ArrowRightOutlined/></button>)}</div>
  </div>;
}

const workflows = [
  ["Explore", "Welcome → Home → Browse or Stores → Product → Store", "splash"],
  ["Save store", "Store → Signed-out prompt → Sign in → Same store → Saved Stores", "stores/s1"],
  ["Registration", "Create account → Check your email → Sign in", "signup"],
  ["Recovery", "Forgot password → Recovery request → Set password → Sign in", "forgot-password"],
  ["Discovery by code", "Enter or scan code → Match → Store or product", "code-entry"],
  ["Discovery by photo", "Photo search → Simulated title → Browse → Product", "photo-search"],
  ["Reservation", "Product → Bag → Checkout → Submitted → R-1001 detail", "reservation-submitted"],
  ["Seller decision", "Seller queue → R-1001 review → Scenario result", "seller/reservation-review"],
  ["Alternative and partial", "Customer detail → Compare → Accept or decline → Updated detail", "reservation-proposal"],
  ["Payment", "Accepted detail → Sample QR → Under review → Seller decision", "payment-proof"],
  ["Pickup", "Accepted → Ready → Complete → RCPT-1001", "reservations"],
  ["POS", "Selection → Review → S-2001 → RCPT-2001 → Sales", "seller/pos"],
  ["Shop lifecycle", "Your shops → Draft → Publish → Archive → History → Restore", "seller/shops"],
  ["Catalog", "Inventory → Manual product or attach → Offering → IDs and photos", "seller/inventory"],
  ["Team", "Account UUID → Team → Role change → Ownership review", "seller/team"],
  ["Network recovery", "Offline → Drafts → Retry → Conflict → Review or discard", "drafts"],
];

function WorkflowGuide({navigate}) {
  return <div className="pn-completion"><PageHead title="Workflow guide" description="Follow coherent prewritten sample snapshots. These links do not run transactions or backend state machines." actions={<Button onClick={()=>navigate("preview")}>Back to page index</Button>}/><div className="pn-workflow-list">{workflows.map(([name,steps,path])=><button key={name} onClick={()=>navigate(path)}><strong>{name}</strong><span>{steps}</span><ArrowRightOutlined/></button>)}</div></div>;
}

function MessagesPage({user,seller,threads,stores,onSendMessage,navigate}) {
  const [selected,setSelected]=useState(threads[0]?.id||null),[draft,setDraft]=useState("");
  const {message}=App.useApp();
  const thread=threads.find(t=>t.id===selected);
  const send=()=>{if(onSendMessage(thread.id,draft)){setDraft("");message.success("Message sent.")}};
  return <div className="pn-completion"><PageHead title="Messages" description="Conversations for this account and selected store."/>
    {!user&&!seller?<Empty description="Sign in to message a store"/>:threads.length?<div className="pn-completion-grid"><section className="pn-completion-panel"><h2>Inbox</h2><List dataSource={threads} renderItem={item=><List.Item><button className="pn-message-inbox-row" onClick={()=>setSelected(item.id)}><strong>{seller?item.customer.name:stores.find(s=>s.id===item.storeId)?.name}</strong><small>{item.messages.at(-1)?.text||"Start a conversation"} · 6 Nov 2026</small></button></List.Item>}/></section><section className="pn-completion-panel"><h2>{thread?seller?thread.customer.name:stores.find(s=>s.id===thread.storeId)?.name:"Choose a conversation"}</h2>{thread?<><Button type="link" onClick={()=>navigate?.("reservations")}>Linked reservation R-1001</Button><div className="pn-message-page-log" role="log">{thread.messages.length?thread.messages.map(item=><p key={item.id}><strong>{item.sender===(seller?"seller":"customer")?"You":item.sender}:</strong> {item.text}<small>{new Intl.DateTimeFormat("en-PH",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Manila"}).format(new Date(item.createdAt))}</small></p>):<Empty description="No messages yet"/>}</div><Input.TextArea aria-label="Message" value={draft} onChange={e=>setDraft(e.target.value)} rows={3} maxLength={2000}/><Button type="primary" disabled={!draft.trim()} onClick={send}>Send message</Button></>:<p>Choose a thread from the inbox, or use the message button to start one.</p>}</section></div>:<Empty description="No conversations for this account and shop"/>}
  </div>;
}

export default function CompletionPages({page,navigate,completion,update,products,stores,cart,onReserve,user,seller,threads,onSendMessage,paymentQR,onPreviewShopChange,emailVerification,onRequestEmailVerification}) {
  if(page==="settings"||page==="seller/settings") return <SettingsPage navigate={navigate} user={user} emailVerification={emailVerification} onRequestEmailVerification={onRequestEmailVerification}/>;
  if(page==="about") return <div className="pn-completion"><PageHead title="About Paninda" description="Paninda connects customers with neighborhood stores."/><div className="pn-completion-grid"><section className="pn-completion-panel"><h2>Shop nearby</h2><p>Browse products, reserve essentials for pickup, and follow each reservation from request to collection.</p></section><section className="pn-completion-panel"><h2>Sell with confidence</h2><p>Manage shop listings, inventory, team access, reservations, payments, and sales from one organized workspace.</p></section></div><Button type="primary" onClick={()=>navigate(seller?"seller/home":"home")}>Back to Home</Button></div>;
  if(page==="notifications"||page==="seller/notifications") return <NotificationsPage navigate={navigate} completion={completion} update={update} seller={seller}/>;
  if(page==="notification-settings"||page==="seller/notification-settings") return <PreferencesPage completion={completion} update={update}/>;
  if(page==="drafts"||page==="seller/drafts") return <DraftsPage navigate={navigate} completion={completion} update={update}/>;
  if(page==="conflict"||page==="seller/conflict") return <ConflictPage navigate={navigate} completion={completion} update={update}/>;
  if(page==="preview"||page==="seller/preview") return <PreviewIndex navigate={navigate} completion={completion} update={update} onPreviewShopChange={onPreviewShopChange}/>;
  if(page==="workflow-guide") return <WorkflowGuide navigate={navigate}/>;
  if(page==="payment-proof") return <PaymentProofPage completion={completion} update={update} paymentQR={paymentQR} navigate={navigate}/>;
  if(page.startsWith("product/")) return <ProductPage id={page.split("/")[1]} products={products} stores={stores} navigate={navigate} onReserve={onReserve} cart={cart}/>;
  if(page==="messages"||page==="seller/messages") return <MessagesPage user={user} seller={seller} threads={threads} stores={stores} onSendMessage={onSendMessage} navigate={navigate}/>;
  if(page==="access-denied") return <Result status="403" title="You do not have access to this workspace" subTitle="Choose a shop you manage or sign in with an owner or manager account." extra={<Button type="primary" onClick={()=>navigate("seller/shops")}>Choose a shop</Button>}/>;
  return <Result status="404" title="This page isn’t here" subTitle="The link may be incomplete, or the page may have moved." extra={<Space><Button type="primary" onClick={()=>navigate("home")}>Back to Home</Button><Button onClick={()=>navigate("stores")}>Browse stores</Button></Space>}/>;
}
