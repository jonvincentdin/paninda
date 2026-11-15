import StoreReviews, {StoreRating} from "./StoreReviews.jsx";
import { useState } from "react";
import { Button, Empty, Image, Input, Select, Tag, Tooltip } from "antd";
import {
  ArrowRightOutlined,
  CheckOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  HeartFilled,
  HeartOutlined,
  SearchOutlined,
  ScanOutlined,
  ShopOutlined,
} from "@ant-design/icons";
import { categories, peso } from "../data.js";
import ProductArt from "./ProductArt.jsx";
export function StoreCard({ store, saved, onSave, onOpen }) {
  return (
    <article className="pn-store-card">
      {!!store.photos?.length && <button className="pn-store-cover" aria-label={`Visit ${store.name}`} onClick={() => onOpen(store.id)}><img src={store.photos[0].url} alt={store.name}/></button>}
      <div className="pn-store-card-top">
        <div className="pn-store-avatar" style={{ background: store.color }}>
          {store.initials}
        </div>
        <Tooltip title={saved ? "Remove from Saved Stores" : "Save store"}>
          <Button
            type="text"
            aria-label={`${saved ? "Unsave" : "Save"} ${store.name}`}
            icon={saved ? <HeartFilled /> : <HeartOutlined />}
            onClick={() => onSave(store.id)}
          />
        </Tooltip>
      </div>
      <button className="pn-store-name" onClick={() => onOpen(store.id)}>
        {store.name}
        <ArrowRightOutlined />
      </button>
      <p>
        <EnvironmentOutlined />
        {store.area}
      </p>
      <StoreRating store={store}/>
      <div className="pn-store-card-bottom">
        <span className={store.open ? "pn-open" : "pn-closed"}>
          <i />
          {store.open ? "Open now" : "Closed"}
        </span>
        <span>{store.hours.includes(" – ") ? `${store.hours.split(" – ")[1]} closing` : store.hours}</span>
      </div>
    </article>
  );
}
export default function Marketplace({
  page,
  products,
  stores,
  saved,
  onSave,
  onStore,
  onProduct,
  onScan,
  initialQuery = "",
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState("All");
  const [area, setArea] = useState("All neighborhoods");
  const [sort, setSort] = useState("Recommended");
  const productMode = (page === "home" || page === "browse");
  const savedMode = page === "saved";
  const filteredStores = stores.filter(
    (s) =>
      (!savedMode || saved.includes(s.id)) &&
      (area === "All neighborhoods" || s.area === area) &&
      (!query ||
        `${s.name} ${s.area}`.toLowerCase().includes(query.toLowerCase())),
  );
  const filtered = products
    .filter(
      (p) =>
        p.listed &&
        (category === "All" || p.category === category) &&
        `${p.name} ${p.brand} ${p.category}`
          .toLowerCase()
          .includes(query.toLowerCase()) &&
        (area === "All neighborhoods" ||
          stores.find((s) => s.id === p.storeId)?.area === area),
    )
    .sort((a, b) =>
      sort === "Price: low to high"
        ? a.price - b.price
        : sort === "Price: high to low"
          ? b.price - a.price
          : sort === "Name: A to Z"
            ? a.name.localeCompare(b.name)
            : 0,
    );
  const clear = () => {
    setQuery("");
    setCategory("All");
    setArea("All neighborhoods");
  };
  return (
    <>
      <section className="pn-discovery">
        <div className="pn-heading-line">
          <div>
            <h1>
              {productMode
                ? "Good finds, close to home."
                : savedMode
                  ? "Saved Stores"
                  : "Small stores. A big part of home."}
            </h1>
            <p>
              {productMode
                ? "Everyday essentials from the stores around your corner."
                : savedMode
                  ? "The familiar places you’ll want to come back to."
                  : "Find a familiar face and your next everyday essential."}
            </p>
          </div>
          <div className="pn-location">
            <EnvironmentOutlined />
            <div>
              <small>Exploring</small>
              <Select
                value={area}
                onChange={setArea}
                aria-label="Neighborhood"
                variant="borderless"
                options={[
                  "All neighborhoods",
                  "Project 4, Quezon City",
                  "Concepcion Uno, Marikina",
                ].map((value) => ({ value, label: value }))}
              />
            </div>
          </div>
        </div>
        <div className="pn-search-row">
          <Input
            size="large"
            prefix={<SearchOutlined />}
            allowClear
            aria-label={productMode ? "Search products" : "Search stores"}
            placeholder={
              productMode
                ? "What’s on your list today? Search rice, coffee, soap…"
                : "Search by store name or neighborhood"
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {productMode && (
            <Button size="large" onClick={onScan} icon={<ScanOutlined />}>Scan a product</Button>
          )}
        </div>
        {productMode && (
          <div className="pn-categories" aria-label="Product categories">
            {categories.map((c) => (
              <Button
                key={c}
                type={category === c ? "primary" : "default"}
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
              >
                {c}
              </Button>
            ))}
          </div>
        )}
      </section>
      <section className="pn-catalog">
        <div className="pn-results-heading">
          <div>
            <h2>
              {productMode
                ? category === "All"
                  ? "Everyday essentials"
                  : category
                : savedMode
                  ? "Saved Stores"
                  : "Stores around you"}
            </h2>
            <p aria-live="polite">
              {productMode
                ? `${filtered.length} products from your neighborhood`
                : `${filteredStores.length} ${savedMode ? "saved stores" : "stores"} to explore`}
            </p>
          </div>
          {productMode && (
            <Select
              aria-label="Sort products"
              value={sort}
              onChange={setSort}
              options={[
                "Recommended",
                "Price: low to high",
                "Price: high to low",
                "Name: A to Z",
              ].map((value) => ({ value, label: value }))}
            />
          )}
        </div>
        {productMode ? (
          <>
            {filtered.length ? (
              <div className="pn-product-grid">
                {filtered.map((p) => {
                  const store = stores.find((s) => s.id === p.storeId);
                  return (
                    <article className="pn-product-card" key={p.id}>
                      <button
                        className="pn-product-image"
                        onClick={() => onProduct(p.id)}
                        aria-label={`View ${p.name}`}
                      >
                        <ProductArt product={p} />
                        <span className="pn-image-arrow">
                          <ArrowRightOutlined />
                        </span>
                        {!p.stock && (
                          <span className="pn-stock-label">
                            Currently unavailable
                          </span>
                        )}
                      </button>
                      <div className="pn-product-copy">
                        <span className="pn-category-label">{p.category}</span>
                        <button
                          onClick={() => onProduct(p.id)}
                          className="pn-product-name"
                        >
                          {p.name}
                        </button>
                        <p>{p.unit}</p>
                        <div className="pn-price-line">
                          <strong>{peso(p.price)}</strong>
                          <span>
                            {p.stock ? "Available" : "Out of stock"}
                          </span>
                        </div>
                        <button
                          className="pn-store-link"
                          onClick={() => onStore(store.id)}
                        >
                          <ShopOutlined />
                          {store.name}
                          <ArrowRightOutlined />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <Empty description="No products match your search">
                <Button onClick={clear}>Clear filters</Button>
              </Empty>
            )}
          </>
        ) : filteredStores.length ? (
          <div className="pn-store-grid">
            {filteredStores.map((store) => (
              <StoreCard
                key={store.id}
                store={store}
                saved={saved.includes(store.id)}
                onSave={onSave}
                onOpen={onStore}
              />
            ))}
          </div>
        ) : (
          <Empty
            description={
              savedMode
                ? "Keep your favorite stores close. Save a store to find it here."
                : "No stores match your search."
            }
          >
            <Button onClick={savedMode ? () => onStore(null) : clear}>
              {savedMode ? "Explore stores" : "Clear filters"}
            </Button>
          </Empty>
        )}
      </section>
      {productMode && (
        <section className="pn-local-stores">
          <div className="pn-results-heading">
            <div>
              <h2>Around the corner</h2>
              <p>Good people. Well-stocked shelves. A familiar hello.</p>
            </div>
            <Button type="link" onClick={() => onStore(null)}>
              Explore stores <ArrowRightOutlined />
            </Button>
          </div>
          <div className="pn-store-grid">
            {stores.map((store) => (
              <StoreCard
                key={store.id}
                store={store}
                saved={saved.includes(store.id)}
                onSave={onSave}
                onOpen={onStore}
              />
            ))}
          </div>
        </section>
      )}
      <div className="pn-values">
        <span>
          <ShopOutlined />
          Neighborhood stores first
        </span>
        <span>
          <CheckOutlined />
          Clear prices in PHP
        </span>
        <span>
          <HeartOutlined />A little closer to home
        </span>
      </div>
    </>
  );
}
export function StoreDetails({
  store, reviews = [], user, onReview, onLikeReview, onReviewSignIn,
  products,
  saved,
  onSave,
  onBack,
  onProduct,
}) {
  return (
    <>
      <Button type="text" onClick={onBack}>
        ← Back to stores
      </Button>
      <section className="pn-store-detail">
        <div className="pn-store-avatar" style={{ background: store.color }}>
          {store.initials}
        </div>
        <div>
          <h1>{store.name}</h1>
          <p>{store.description}</p>
          <StoreRating store={store}/>
          <div className="pn-store-meta">
            <span>
              <EnvironmentOutlined />
              {store.address ? `${store.address} · ${store.area}` : store.area}
            </span>
            <span>
              <ClockCircleOutlined />
              {store.hours}
            </span>
            <Tag color={store.open ? "green" : "default"}>
              {store.open ? "Open now" : "Closed"}
            </Tag>
          </div>
          <p className="pn-fine"><strong>Store sharing code:</strong> {store.code}. This opens the storefront and is not a payment QR.</p>
        </div>
        <Button
          icon={saved ? <HeartFilled /> : <HeartOutlined />}
          onClick={() => onSave(store.id)}
        >
          {saved ? "Saved store" : "Save store"}
        </Button>
      </section>
      {!!store.photos?.length && <section className="pn-store-gallery" aria-label={`${store.name} photos`}><Image.PreviewGroup>{store.photos.map((photo, index) => <Image key={photo.id} src={photo.url} alt={`${store.name} photo ${index + 1}`} width="100%" height={220} style={{objectFit: "cover"}}/>)}</Image.PreviewGroup></section>}
      <div className="pn-results-heading">
        <div>
          <h2>On the shelves</h2>
          <p>
            {products.filter((p) => p.storeId === store.id && p.listed).length}{" "}
            products available to reserve
          </p>
        </div>
      </div>
      <div className="pn-product-grid">
        {products
          .filter((p) => p.storeId === store.id && p.listed)
          .map((p) => (
            <article className="pn-product-card" key={p.id}>
              <button
                className="pn-product-image"
                onClick={() => onProduct(p.id)}
                aria-label={`View ${p.name}`}
              >
                <ProductArt product={p} />
              </button>
              <div className="pn-product-copy">
                <button
                  className="pn-product-name"
                  onClick={() => onProduct(p.id)}
                >
                  {p.name}
                </button>
                <p>{p.unit}</p>
                <div className="pn-price-line">
                  <strong>{peso(p.price)}</strong>
                  <span>{p.stock ? "Available" : "Out of stock"}</span>
                </div>
              </div>
            </article>
          ))}
      </div>
      <StoreReviews key={store.id} store={store} reviews={reviews} user={user} onSave={onReview} onLike={onLikeReview} onSignIn={onReviewSignIn}/>
    </>
  );
}

