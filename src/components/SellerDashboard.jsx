import { useMemo, useState } from "react";
import { Button, Checkbox, Empty, Segmented, Tag, Tooltip } from "antd";
import {
  AppstoreOutlined,
  ArrowRightOutlined,
  BarsOutlined,
  CheckCircleOutlined,
  EditOutlined,
  FileImageOutlined,
  ShopOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import { activeReservation, availableQuantity } from "../commerce.js";
import { peso } from "../data.js";
import { BarChart } from "./charts/bar-chart.jsx";
import { Bar } from "./charts/bar.jsx";
import { BarXAxis } from "./charts/bar-x-axis.jsx";
import { Grid } from "./charts/grid.jsx";
import { ChartTooltip } from "./charts/tooltip/index.js";
import { PieChart } from "./charts/pie-chart.jsx";
import { PieSlice } from "./charts/pie-slice.jsx";
import { PieCenter } from "./charts/pie-center.jsx";
import {
  Legend,
  LegendItem,
  LegendLabel,
  LegendMarker,
  LegendValue,
} from "./charts/legend/index.js";

const chartColors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

function StoreCover({ shop }) {
  const photo = shop.photos?.[0];
  if (photo?.url) {
    return <img src={photo.url} alt={`${shop.name} storefront`} />;
  }
  return (
    <div className="pn-shop-cover-empty" aria-label={`${shop.name} has no cover photo`}>
      <FileImageOutlined />
      <span>Add a cover photo</span>
    </div>
  );
}

export default function SellerDashboard({
  store,
  stores,
  products,
  reservations,
  allReservations = reservations,
  history,
  team,
  paymentQR,
  onNavigate,
  onStoreChange,
  onBulkStoreStatus,
}) {
  const [view, setView] = useState("cards");
  const [selected, setSelected] = useState([store.id]);
  const [pieHover, setPieHover] = useState(null);
  const managedStores = stores.filter((shop) => shop.sellerId === "seller-1");

  const shopReport = useMemo(
    () =>
      managedStores.map((shop, index) => {
        const shopProducts = products.filter((product) => product.storeId === shop.id);
        const available = shopProducts.reduce(
          (sum, product) => sum + Math.max(0, availableQuantity(product, allReservations)),
          0,
        );
        const inventoryValue = shopProducts.reduce(
          (sum, product) =>
            sum + Math.max(0, availableQuantity(product, allReservations)) * product.price,
          0,
        );
        const shopReservations = allReservations.filter(
          (reservation) => reservation.storeId === shop.id,
        );
        return {
          ...shop,
          chartLabel: shop.name.replace(/\s+(Corner Store|Mart|Shop)$/i, ""),
          available,
          inventoryValue,
          productCount: shopProducts.length,
          lowCount: shopProducts.filter(
            (product) => availableQuantity(product, allReservations) < 10,
          ).length,
          requestCount: shopReservations.filter(
            (reservation) => reservation.status === "Pending review",
          ).length,
          color: chartColors[index % chartColors.length],
        };
      }),
    [allReservations, managedStores, products],
  );

  const currentReservations = reservations.filter(
    (reservation) => reservation.storeId === store.id,
  );
  const active = currentReservations.filter(activeReservation);
  const pending = currentReservations.filter(
    (reservation) => reservation.status === "Pending review",
  );
  const completed = currentReservations.filter(
    (reservation) => reservation.status === "Completed",
  );
  const collected = completed.reduce((sum, reservation) => sum + reservation.total, 0);
  const totalAvailable = shopReport.reduce((sum, shop) => sum + shop.available, 0);
  const totalInventoryValue = shopReport.reduce(
    (sum, shop) => sum + shop.inventoryValue,
    0,
  );
  const totalLow = shopReport.reduce((sum, shop) => sum + shop.lowCount, 0);
  const missingPhotos = shopReport.filter((shop) => !shop.photos?.length).length;
  const activeMembers = team.filter((member) =>
    member.storeIds?.some((storeId) => managedStores.some((shop) => shop.id === storeId)),
  ).length;
  const activity = history.filter((entry) => entry.storeId === store.id).slice(0, 3);

  const pieData = shopReport.map((shop) => ({
    label: shop.name,
    value: shop.inventoryValue,
    color: shop.color,
    maxValue: totalInventoryValue,
  }));
  const barData = shopReport.map((shop) => ({
    name: shop.chartLabel,
    available: shop.available,
  }));

  const toggleStore = (storeId) => {
    setSelected((current) =>
      current.includes(storeId)
        ? current.filter((id) => id !== storeId)
        : [...current, storeId],
    );
  };
  const chooseStore = (shop, destination = "inventory") => {
    onStoreChange(shop.id);
    onNavigate(destination);
  };
  const editSelection = () => {
    if (selected.length !== 1) return;
    const shop = managedStores.find((item) => item.id === selected[0]);
    if (shop) chooseStore(shop, "details");
  };
  const applyOpenState = (open) => {
    if (!selected.length) return;
    onBulkStoreStatus(selected, open);
  };

  return (
    <div className="pn-dashboard pn-seller-dashboard pn-seller-report-dashboard">
      <section className="pn-seller-report" aria-labelledby="pn-report-title">
        <div className="pn-report-heading">
          <div>
            <span className="pn-report-store"><ShopOutlined /> {managedStores.length} managed shops</span>
            <h1 id="pn-report-title">Business report</h1>
            <p>Current inventory position and shop contribution across your portfolio.</p>
          </div>
          <div className="pn-report-updated">
            <span>Selected shop</span>
            <strong>{store.name}</strong>
          </div>
        </div>

        <div className="pn-report-metrics" aria-label="Seller report totals">
          <button onClick={() => onNavigate("inventory")}>
            <span>Available units</span>
            <strong>{totalAvailable}</strong>
            <small>Across {shopReport.length} shops</small>
          </button>
          <div>
            <span>Inventory retail value</span>
            <strong>{peso(totalInventoryValue)}</strong>
            <small>Price × available quantity</small>
          </div>
          <button onClick={() => onNavigate("reservations")}>
            <span>Needs review</span>
            <strong>{pending.length}</strong>
            <small>At {store.name}</small>
          </button>
          <div>
            <span>Collected</span>
            <strong>{peso(collected)}</strong>
            <small>{completed.length} completed pickups</small>
          </div>
        </div>

        <div className="pn-report-charts">
          <article className="pn-report-chart pn-report-bar-chart">
            <div className="pn-report-chart-heading">
              <div>
                <h2>Available stock by shop</h2>
                <p>Sellable units after reservation holds.</p>
              </div>
              <span>{totalAvailable} units</span>
            </div>
            <div className="pn-bklit-bar" aria-label="Bar chart of available stock by shop">
              <BarChart
                data={barData}
                xDataKey="name"
                aspectRatio="2.1 / 1"
                margin={{ top: 20, right: 18, bottom: 48, left: 18 }}
              >
                <Grid horizontal numTicksRows={4} hideHorizontalEdgeLines />
                <Bar dataKey="available" fill="var(--chart-1)" lineCap="round" />
                <BarXAxis showAllLabels />
                <ChartTooltip showDatePill />
              </BarChart>
            </div>
          </article>

          <article className="pn-report-chart pn-report-contribution">
            <div className="pn-report-chart-heading">
              <div>
                <h2>Shop contribution</h2>
                <p>Share of current inventory retail value.</p>
              </div>
              <span>{peso(totalInventoryValue)}</span>
            </div>
            <div className="pn-contribution-layout">
              <div className="pn-bklit-pie" aria-label="Donut chart of inventory value by shop">
                <PieChart
                  data={pieData}
                  innerRadius={66}
                  padAngle={0.025}
                  cornerRadius={7}
                  hoveredIndex={pieHover}
                  onHoverChange={setPieHover}
                >
                  {pieData.map((item, index) => (
                    <PieSlice
                      key={item.label}
                      index={index}
                      hoverEffect="grow"
                      hoverOffset={7}
                    />
                  ))}
                  <PieCenter
                    defaultLabel="Inventory value"
                    prefix="₱"
                    formatOptions={{ notation: "compact", maximumFractionDigits: 1 }}
                    valueClassName="pn-report-donut-value"
                    labelClassName="pn-report-donut-label"
                  />
                </PieChart>
              </div>
              <Legend
                items={pieData}
                hoveredIndex={pieHover}
                onHoverChange={setPieHover}
                className="pn-report-legend"
              >
                <LegendItem className="pn-report-legend-item">
                  <div className="pn-report-legend-name">
                    <LegendMarker />
                    <LegendLabel />
                  </div>
                  <LegendValue
                    showPercentage
                    formatValue={(value) => peso(value)}
                  />
                </LegendItem>
              </Legend>
            </div>
          </article>
        </div>
      </section>

      <section className="pn-seller-action-center" aria-labelledby="pn-action-title">
        <div className="pn-dashboard-section-heading">
          <div>
            <h2 id="pn-action-title">Seller action center</h2>
            <p>What needs attention across the portfolio right now.</p>
          </div>
          <Button type="link" onClick={() => onNavigate("history")}>
            View activity <ArrowRightOutlined />
          </Button>
        </div>
        <div className="pn-seller-action-grid">
          <button onClick={() => onNavigate("reservations")}>
            <span className={pending.length ? "pn-action-icon urgent" : "pn-action-icon"}>
              <CheckCircleOutlined />
            </span>
            <span>
              <strong>{pending.length} requests to review</strong>
              <small>{active.length} active reservations at the selected shop</small>
            </span>
            <ArrowRightOutlined />
          </button>
          <button onClick={() => onNavigate("inventory")}>
            <span className={totalLow ? "pn-action-icon warning" : "pn-action-icon"}>
              <WarningOutlined />
            </span>
            <span>
              <strong>{totalLow} products need a stock check</strong>
              <small>Fewer than 10 available units across managed shops</small>
            </span>
            <ArrowRightOutlined />
          </button>
          <button onClick={() => onNavigate("details")}>
            <span className="pn-action-icon"><FileImageOutlined /></span>
            <span>
              <strong>{missingPhotos} shops need a cover photo</strong>
              <small>Store photos make each shop easier to recognize</small>
            </span>
            <ArrowRightOutlined />
          </button>
          <button onClick={() => onNavigate(paymentQR?.url ? "team" : "payments")}>
            <span className="pn-action-icon"><ShopOutlined /></span>
            <span>
              <strong>{activeMembers} active team members</strong>
              <small>{paymentQR?.url ? "Payment QR is configured" : "Payment QR still needs setup"}</small>
            </span>
            <ArrowRightOutlined />
          </button>
        </div>
        {!!activity.length && (
          <div className="pn-seller-activity-line">
            <span>Latest at {store.name}</span>
            {activity.map((entry) => (
              <span key={entry.id}>
                <strong>{entry.product}</strong> {entry.delta > 0 ? "+" : ""}{entry.delta}
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="pn-shop-portfolio" aria-labelledby="pn-shops-title">
        <div className="pn-shop-portfolio-heading">
          <div>
            <h2 id="pn-shops-title">Your shops</h2>
            <p>Select one shop to edit its details, or select several for a bulk status update.</p>
          </div>
          <Segmented
            aria-label="Shop display"
            value={view}
            onChange={setView}
            options={[
              { value: "cards", label: "Cards", icon: <AppstoreOutlined /> },
              { value: "list", label: "List", icon: <BarsOutlined /> },
            ]}
          />
        </div>

        <div className="pn-shop-selection-bar">
          <Checkbox
            checked={selected.length === managedStores.length}
            indeterminate={selected.length > 0 && selected.length < managedStores.length}
            onChange={(event) =>
              setSelected(event.target.checked ? managedStores.map((shop) => shop.id) : [])
            }
          >
            {selected.length ? `${selected.length} selected` : "Select all shops"}
          </Checkbox>
          <div>
            <Tooltip title={selected.length === 1 ? "" : "Select exactly one shop to edit its details"}>
              <Button icon={<EditOutlined />} disabled={selected.length !== 1} onClick={editSelection}>
                Edit details
              </Button>
            </Tooltip>
            <Button disabled={!selected.length} onClick={() => applyOpenState(true)}>
              Open selected
            </Button>
            <Button disabled={!selected.length} onClick={() => applyOpenState(false)}>
              Close selected
            </Button>
          </div>
        </div>

        {managedStores.length ? (
          <div className={view === "cards" ? "pn-shop-portfolio-grid" : "pn-shop-portfolio-list"}>
            {shopReport.map((shop) => (
              <article
                className={selected.includes(shop.id) ? "pn-shop-portfolio-item selected" : "pn-shop-portfolio-item"}
                key={shop.id}
              >
                <div className="pn-shop-select">
                  <Checkbox
                    checked={selected.includes(shop.id)}
                    onChange={() => toggleStore(shop.id)}
                    aria-label={`Select ${shop.name}`}
                  />
                </div>
                <button className="pn-shop-cover" onClick={() => chooseStore(shop, "details")}>
                  <StoreCover shop={shop} />
                </button>
                <div className="pn-shop-portfolio-content">
                  <div className="pn-shop-portfolio-title">
                    <div>
                      <h3>{shop.name}</h3>
                      <p>{shop.area}</p>
                    </div>
                    <Tag color={shop.lifecycle === "published" ? "green" : shop.lifecycle === "draft" ? "gold" : "default"}>
                      {shop.lifecycle}
                    </Tag>
                  </div>
                  <dl>
                    <div><dt>Products</dt><dd>{shop.productCount}</dd></div>
                    <div><dt>Available</dt><dd>{shop.available}</dd></div>
                    <div><dt>Requests</dt><dd>{shop.requestCount}</dd></div>
                  </dl>
                  <div className="pn-shop-card-actions">
                    <span className={shop.open ? "open" : ""}>{shop.open ? "Open now" : "Closed"}</span>
                    <Button type="link" onClick={() => chooseStore(shop)}>
                      Open workspace <ArrowRightOutlined />
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <Empty description="No shops are assigned to this seller" />
        )}
      </section>
    </div>
  );
}
