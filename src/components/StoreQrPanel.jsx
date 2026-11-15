import {useState} from "react";
import {App, Button, Input, Space, theme} from "antd";
import {CopyOutlined, DownloadOutlined, LinkOutlined, QrcodeOutlined} from "@ant-design/icons";
import QRCode from "qrcode";
import {storeLink} from "../store-qr.js";

const defaultSite = () => `${window.location.origin}${window.location.pathname}`;

export default function StoreQrPanel({store}) {
  const {message} = App.useApp();
  const {token} = theme.useToken();
  const [site, setSite] = useState(defaultSite);
  const [generated, setGenerated] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const generate = async () => {
    setBusy(true); setError(""); setGenerated(null);
    try {
      const link = storeLink(site, store.id);
      const image = await QRCode.toDataURL(link, {errorCorrectionLevel: "M", width: 400, margin: 3, color: {dark: "#202723", light: "#ffffff"}});
      setGenerated({link, image});
    } catch (cause) {setError(cause.message || "The QR code could not be generated. Check the site address.");}
    finally {setBusy(false);}
  };
  const copy = async () => {
    try {await navigator.clipboard.writeText(generated.link); message.success("Store link copied.");}
    catch {message.info("Copy the store link from the field below."); document.querySelector("#pn-store-qr-link")?.focus(); document.querySelector("#pn-store-qr-link")?.select();}
  };
  const download = () => {
    const anchor = document.createElement("a"); anchor.href = generated.image;
    anchor.download = `paninda-store-${store.id}.png`; document.body.appendChild(anchor); anchor.click(); anchor.remove();
  };
  return <section className="pn-store-qr-page" aria-label="Store QR code">
    <div className="pn-store-qr-heading"><div><h2>Share {store.name}</h2><p>Generate a QR code that opens this store’s customer page. Each store has its own link.</p></div><QrcodeOutlined aria-hidden="true"/></div>
    <div className="pn-store-qr-layout"><div className="pn-store-qr-preview">{generated ? <><div className="pn-store-qr-image"><img src={generated.image} alt={`QR code opening ${store.name}`}/></div><strong>{store.name}</strong><p>Scan to visit this store</p></> : <div className="pn-store-qr-empty"><QrcodeOutlined/><strong>Your store QR will appear here</strong><span>Choose a site address and generate it below.</span></div>}</div>
      <div className="pn-store-qr-controls"><label htmlFor="pn-store-qr-site">Site address</label><p>Use the address where customers can open Paninda.</p><Input id="pn-store-qr-site" value={site} onChange={event => {setSite(event.target.value); setGenerated(null); setError("");}} placeholder="https://your-site.example" aria-invalid={!!error}/>{error && <p className="pn-store-qr-error" role="alert" style={{color: token.colorErrorText}}>{error}</p>}<Button type="primary" loading={busy} onClick={generate}>Generate store QR</Button>
        {generated && <div className="pn-store-qr-share"><label htmlFor="pn-store-qr-link">Store link</label><Input id="pn-store-qr-link" readOnly value={generated.link} suffix={<LinkOutlined/>} onFocus={event => event.target.select()}/><Space wrap><Button icon={<CopyOutlined/>} onClick={copy}>Copy link</Button><Button icon={<DownloadOutlined/>} onClick={download}>Download PNG</Button></Space></div>}
        {!/^s[1-3]$/.test(store.id) && <p className="pn-fine">This new store currently exists only in this browser session. Share its QR when the store is available on your published site.</p>}
        <p className="pn-store-qr-explain">This QR opens the store page. The payment QR is managed separately and is shared by all your stores.</p>
      </div>
    </div>
  </section>;
}
