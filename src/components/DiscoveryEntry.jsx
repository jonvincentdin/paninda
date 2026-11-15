import { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Empty,
  Input,
  Space,
  Tabs,
  Tag,
} from "antd";
import {
  CameraOutlined,
  SearchOutlined,
  ShopOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { PageHead } from "./CompletionPages.jsx";
import ProductArt from "./ProductArt.jsx";
import { peso } from "../data.js";

export function CodeEntry({ stores, products, navigate }) {
  const [tab, setTab] = useState("store");
  const [value, setValue] = useState("");
  const [state, setState] = useState("Ready");
  const store = stores.find((item) => item.id === "s1") || stores[0];
  const riceOffers = products.filter(
    (item) => (item.catalogId || item.id) === "p1",
  );

  const result = useMemo(() => {
    if (state === "Store match") return { store };
    if (state === "Product match") return { offers: riceOffers.slice(0, 1) };
    if (state === "Multiple offers") return { offers: riceOffers };
    return null;
  }, [state, store, riceOffers]);

  const findCode = () => {
    const clean = value.trim().toUpperCase();
    if (!clean || clean.length < 4 || /^HTTPS?:|PAY|GCASH|MAYA/.test(clean)) {
      setState("Invalid code");
      return;
    }
    const matchedStore = stores.find(
      (item) => item.code?.toUpperCase() === clean || item.id.toUpperCase() === clean,
    );
    if (tab === "store" && matchedStore) {
      setState("Store match");
      return;
    }
    const matchedProducts = products.filter(
      (item) =>
        item.code?.toUpperCase() === clean || item.barcode?.toUpperCase() === clean,
    );
    if (tab === "product" && matchedProducts.length) {
      const catalogId = matchedProducts[0].catalogId || matchedProducts[0].id;
      const offers = products.filter(
        (item) => (item.catalogId || item.id) === catalogId,
      );
      setState(offers.length > 1 ? "Multiple offers" : "Product match");
      return;
    }
    setState("No match");
  };

  return (
    <div className="pn-completion pn-code-entry">
      <PageHead
        title="Scan or enter a code"
        description="Open a store or product using its Paninda code."
      />
      <div className="pn-completion-grid pn-code-entry-grid">
        <section className="pn-completion-panel">
          <Tabs
            activeKey={tab}
            onChange={(next) => {
              setTab(next);
              setValue("");
              setState("Ready");
            }}
            items={[
              { key: "store", label: "Store code" },
              { key: "product", label: "Product code or barcode" },
            ]}
          />
          <label htmlFor="pn-code-entry">{tab === "store" ? "Store code" : "Product code or barcode"}</label>
          <Input
            id="pn-code-entry"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onPressEnter={findCode}
            placeholder={tab === "store" ? "e.g. SANTOS-CORNER" : "e.g. P-1001"}
            prefix={<SearchOutlined />}
          />
          <p className="pn-fine">
            Enter a Paninda store code, product code, or numeric product barcode.
          </p>
          <Space wrap>
            <Button type="primary" onClick={findCode}>Open code</Button>
            <Button icon={<CameraOutlined />} onClick={() => setState("Camera preview")}>Scan with camera</Button>
            <Button onClick={() => navigate("stores")}>Browse stores</Button>
          </Space>
        </section>

        <section className="pn-completion-panel" aria-live="polite">
          <h2>Code result</h2>
          {state === "Ready" && <Empty description="Enter a code to find a store or product" />}
          {state === "Camera preview" && (
            <div className="pn-camera-preview">
              <CameraOutlined />
              <strong>Camera scanner</strong>
              <span>Center a store QR or product barcode inside the frame.</span>
            </div>
          )}
          {state === "Camera denied" && <Alert type="warning" showIcon title="Camera access was denied" description="Enter the code manually or allow camera access in browser settings." />}
          {state === "Camera unsupported" && <Alert type="info" showIcon title="Camera scanning is unavailable" description="Manual code entry remains available on this device." />}
          {state === "Invalid code" && <Alert type="error" showIcon title="This code is not supported" description="Use a Paninda store code, product code, or numeric product barcode. Payment codes cannot be opened here." />}
          {state === "No match" && <Alert type="warning" showIcon title="No match found" description="Check the code or browse stores and products instead." />}
          {result?.store && (
            <div className="pn-code-result-card">
              <ShopOutlined />
              <div>
                <Tag color="green">Store match</Tag>
                <h3>{result.store.name}</h3>
                <p>{result.store.area} · {result.store.hours}</p>
                <Button type="primary" onClick={() => navigate(`stores/${result.store.id}`)}>Open store</Button>
              </div>
            </div>
          )}
          {result?.offers && (
            <div>
              <Tag color="green">{result.offers.length > 1 ? "Multiple store offers" : "Product match"}</Tag>
              <h3>Jasmine Rice</h3>
              <p>Choose a store offer. A code identifies the product; it does not confirm stock or payment.</p>
              <div className="pn-code-offers">
                {result.offers.map((offer) => {
                  const offerStore = stores.find((item) => item.id === offer.storeId);
                  return (
                    <button key={offer.id} onClick={() => navigate(`product/${offer.id}`)}>
                      <span>{offerStore?.name || "Store"}</span>
                      <strong>{peso(offer.price)}</strong>
                      <small>{offer.stock > 0 ? "Availability shown" : "Unavailable"}</small>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export function PhotoSearchPreview({ products, navigate }) {
  const [state, setState] = useState("Ready");
  const [manualName, setManualName] = useState("");
  const suggested = products.find((item) => item.id === "p1") || products[0];
  return (
    <div className="pn-completion pn-photo-search-preview">
      <PageHead
        title="Search by product photo"
        description="Choose a clear product photo to find matching catalog items."
      />
      <div className="pn-completion-grid">
        <section className="pn-completion-panel">
          <h2>Product photo</h2>
          <div className="pn-camera-preview">
            <CameraOutlined />
            <strong>Frame the front of one product</strong>
            <span>Use a clear, well-lit photo for the best match.</span>
          </div>
          <Space wrap>
            <Button icon={<CameraOutlined />} onClick={() => setState("Camera preview")}>Use camera</Button>
            <Button icon={<UploadOutlined />} onClick={() => setState("Suggested title")}>Choose photo</Button>
          </Space>
        </section>
        <section className="pn-completion-panel" aria-live="polite">
          <h2>Search suggestion</h2>
          {state === "Suggested title" && suggested ? (
            <div className="pn-photo-suggestion">
              <ProductArt product={suggested} />
              <Tag>Possible match</Tag>
              <h3>Jasmine Rice</h3>
              <p>Use this match to continue to the product and compare nearby offers.</p>
              <Button type="primary" onClick={() => navigate(`product/${suggested.id}`)}>Search this title</Button>
            </div>
          ) : state === "No match" ? (
            <Alert type="info" showIcon title="No close title suggestion" description="Search by product name instead." />
          ) : state === "Camera denied" ? (
            <Alert type="warning" showIcon title="Camera access was denied" description="Choose a photo or use manual-name search." />
          ) : state === "Camera error" ? (
            <Alert type="error" showIcon title="The camera could not start" description="Choose a supported image file or search manually." />
          ) : (
            <Empty description={state === "Camera preview" ? "Center the product inside the frame" : "Choose a photo to find a match"} />
          )}
          <label htmlFor="pn-photo-manual-name">Search by product name</label>
          <Input
            id="pn-photo-manual-name"
            value={manualName}
            onChange={(event) => setManualName(event.target.value)}
            placeholder="e.g. Jasmine Rice"
          />
          <Button disabled={!manualName.trim()} onClick={() => navigate("browse")}>Search products</Button>
        </section>
      </div>
    </div>
  );
}
