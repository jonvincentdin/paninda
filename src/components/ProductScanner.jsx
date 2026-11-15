import {useEffect, useRef, useState} from "react";
import {Alert, Button, Empty, Input, Space, Spin} from "antd";
import {ArrowRightOutlined, CameraOutlined, ScanOutlined, SearchOutlined, UploadOutlined} from "@ant-design/icons";
import {matchProductPhoto} from "../product-images.js";
import ProductArt from "./ProductArt.jsx";
import {peso} from "../data.js";

export default function ProductScanner({products, stores, onProduct, onSearch}) {
  const video = useRef(null), stream = useRef(null), session = useRef(0), upload = useRef(null);
  const [running, setRunning] = useState(false), [starting, setStarting] = useState(false);
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const [photo, setPhoto] = useState(null), [results, setResults] = useState(null), [query, setQuery] = useState("");
  const supported = !!navigator.mediaDevices?.getUserMedia;
  const stopTracks = () => {stream.current?.getTracks().forEach(track => track.stop()); stream.current = null; if (video.current) video.current.srcObject = null;};
  const stop = () => {session.current++; stopTracks(); setRunning(false); setStarting(false);};
  useEffect(() => {const generation = session; return () => {generation.current++; stream.current?.getTracks().forEach(track => track.stop());};}, []);
  const start = async () => {
    const current = ++session.current; stopTracks(); setError(""); setPhoto(null); setResults(null); setStarting(true);
    try {
      const media = await navigator.mediaDevices.getUserMedia({video: {facingMode: {ideal: "environment"}}, audio: false});
      if (current !== session.current) {media.getTracks().forEach(track => track.stop()); return;}
      stream.current = media; video.current.srcObject = media; await video.current.play();
      if (current !== session.current) return;
      setRunning(true); setStarting(false);
    } catch (e) {if (current !== session.current) return; stop(); setError(e.name === "NotAllowedError" ? "Camera access was denied. Allow access or choose a product photo." : "The camera could not start. Choose a product photo or search by name.");}
  };
  const match = async url => {
    stopTracks(); const current = ++session.current; setRunning(false); setStarting(false); setPhoto(url); setBusy(true); setResults(null); setError("");
    try {const matches = await matchProductPhoto(url, products); if (current === session.current) setResults(matches);}
    catch (e) {if (current === session.current) {setPhoto(null); setError(e.message);}}
    finally {if (current === session.current) setBusy(false);}
  };
  const capture = () => {
    if (!video.current?.videoWidth) {setError("The camera is still getting ready. Try again in a moment."); return;}
    const canvas = document.createElement("canvas"); const scale = Math.min(1, 1200 / video.current.videoWidth);
    canvas.width = video.current.videoWidth * scale; canvas.height = video.current.videoHeight * scale;
    canvas.getContext("2d").drawImage(video.current, 0, 0, canvas.width, canvas.height); match(canvas.toDataURL("image/jpeg", 0.9));
  };
  const choose = event => {
    const file = event.target.files[0]; event.target.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {setError("Choose a PNG, JPG or WebP product photo up to 5 MB."); return;}
    stop(); const current = ++session.current; setBusy(true); setError("");
    const reader = new FileReader();
    reader.onload = () => {if (current === session.current) match(reader.result);};
    reader.onerror = () => {if (current === session.current) {setBusy(false); setError("The photo could not be read. Try another image.");}};
    reader.readAsDataURL(file);
  };
  return <div className="pn-product-scanner">
    <p className="pn-scan-intro">Show the front of the product. Keep its packaging clear, centered, and well lit.</p>
    <div className={`pn-product-camera ${running ? "running" : ""}`}><video ref={video} muted playsInline aria-label="Live product camera"/>{photo ? <img src={photo} alt="Product photo to match"/> : !running && <div><ScanOutlined/><strong>Scan the product itself</strong><span>Face the label toward your camera.</span></div>}{busy && <div className="pn-scan-progress" role="status"><Spin/><span>Finding similar products…</span></div>}</div>
    <Space wrap>{running ? <><Button type="primary" icon={<ScanOutlined/>} onClick={capture}>Capture product</Button><Button onClick={stop}>Stop camera</Button></> : <Button type="primary" icon={<CameraOutlined/>} disabled={!supported || busy} loading={starting} onClick={start}>{photo ? "Retake product photo" : "Open product camera"}</Button>}<Button icon={<UploadOutlined/>} disabled={busy || starting} onClick={() => upload.current.click()}>Choose product photo</Button></Space>
    <input ref={upload} type="file" accept="image/png,image/jpeg,image/webp" capture="environment" aria-label="Choose product photo file" style={{display: "none"}} onChange={choose}/>
    {!supported && <p className="pn-fine">Camera access is unavailable in this browser. Choose a product photo to continue.</p>}
    {error && <Alert type="warning" showIcon title={error}/>}
    {results !== null && <section className="pn-scan-results" aria-live="polite"><h3>{results.length ? "Possible matches" : "No close match found"}</h3>{results.length ? <><p>Check the product and store before choosing.</p>{results.map(product => <button key={product.id} className="pn-scan-match" onClick={() => onProduct(product.id)}><ProductArt product={product} small/><span><strong>{product.name}</strong><small>{stores.find(store => store.id === product.storeId)?.name} · {product.unit}</small><b>{peso(product.price)}</b></span><ArrowRightOutlined/></button>)}</> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Try a clearer front view, or search for the product by name."/>}</section>}
    <form className="pn-scan-name-search" onSubmit={event => {event.preventDefault(); if (query.trim()) {stop(); onSearch(query.trim());}}}><label htmlFor="pn-scan-product-name">Search by product name</label><div><Input id="pn-scan-product-name" value={query} onChange={e => setQuery(e.target.value)} placeholder="e.g. rice or coffee" maxLength={100}/><Button htmlType="submit" icon={<SearchOutlined/>} aria-label="Search product name" disabled={!query.trim()}/></div></form>
    <p className="pn-fine">Photos stay on this device and are compared with catalog images. A match is a suggestion; always check the product details.</p>
  </div>;
}
