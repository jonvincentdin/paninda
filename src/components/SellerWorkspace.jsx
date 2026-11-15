import { useState } from "react";
import {
  Alert,
  App,
  Avatar,
  Button,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Segmented,
  Space,
  Switch,
  Table,
  Tag,
  Upload,
} from "antd";
import {
  EditOutlined,
  ArrowLeftOutlined,
  PlusOutlined,
  SearchOutlined,
  ShopOutlined,
  SwapOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { categories, peso } from "../data.js";
import StoreEditor from "./StoreEditor.jsx";
import SellerHome from "./SellerDashboard.jsx";
import StoreQrPanel from "./StoreQrPanel.jsx";
import TeamMemberForm from "./TeamMemberForm.jsx";
import Reservations from "./Reservations.jsx";
import PaymentSettings from "./PaymentSettings.jsx";
import StockMovement from "./StockMovement.jsx";
import { heldQuantity, availableQuantity } from "../commerce.js";
import ProductArt from "./ProductArt.jsx";
export default function SellerWorkspace({
  activeSection = "inventory",
  role = "Owner",
  sellerName = "Jamie Cruz",
  activeStoreId, onStoreChange, onSectionChange, initialReservationId, onOpenReservation,
  reservations, allReservations = reservations, onReservationAction, paymentQR, onPaymentQRChange, onMove,
  products,
  setProducts,
  stores,
  setStores,
  team,
  setTeam,
  history,
  setHistory,
  onCommand,
}) {
  const { message, modal } = App.useApp();
  const [storeRevision, setStoreRevision] = useState(0);
  const [stockFilter, setStockFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [stock, setStock] = useState(null);
  const [addingMember, setAddingMember] = useState(false);
  const [photos, setPhotos] = useState({});
  const [form] = Form.useForm();
  const [stockForm] = Form.useForm();
  const managedStores = stores.filter(s => s.sellerId === "seller-1");
  const store = managedStores.find(s => s.id === activeStoreId) || managedStores[0] || {id: "new", name: "New shop", description: "", area: "", hours: "", lifecycle: "draft", open: false, color: "#e5eddf"};
  const execute = async (action, payload, shopId = store.id) => {
    if (!onCommand) return null;
    try {return await onCommand(action, payload, shopId === "new" ? null : shopId);}
    catch (problem) {message.error(problem.message || "The change could not be saved."); return false;}
  };
  const archived = store.lifecycle === "archived";
  const editable = role !== "Staff" && !archived;
  const mine = products.filter(
    (p) =>
      p.storeId === store.id && p.name.toLowerCase().includes(query.toLowerCase()) && (stockFilter === "All" || (stockFilter === "Low stock" ? availableQuantity(p, reservations) > 0 && availableQuantity(p, reservations) < 10 : availableQuantity(p, reservations) === 0)),
  );
  const edit = (p) => {
    if (p?.catalogOwnerStoreId && p.catalogOwnerStoreId !== store.id) {onSectionChange(`listing/${p.id}`); return;}
    setEditing(p || {});
    form.resetFields();
    form.setFieldsValue(
      p || {
        category: "Pantry",
        price: 1,
        stock: 0,
        unit: "1 pack",
        listed: true,
      },
    );
  };
  const adjust = (p) => {
    stockForm.resetFields();
    setStock(p);
  };
  const saveProduct = async (v, timestamp) => {
    if (!editable) return;
    const existing = editing?.id;
    if (onCommand) {
      const productId = editing?.productId || editing?.catalogId;
      if (existing) {
        const updated = await execute("update_product", {product_id: productId, name: v.name, description: v.description || "", category: v.category.toLowerCase(), unit: v.unit, is_published: true, revision: editing.productRevision});
        if (updated === false) return;
        const listing = await execute("update_listing", {product_id: productId, price_centavos: Math.round(v.price * 100), is_listed: Boolean(v.listed), availability: editing.availability || "available", revision: editing.revision});
        if (listing === false) return;
      } else {
        const created = await execute("create_product", {name: v.name, description: v.description || "", category: v.category.toLowerCase(), unit: v.unit, is_published: true, price_centavos: Math.round(v.price * 100)});
        if (created === false) return;
        const listing = await execute("update_listing", {product_id: created.product_id, price_centavos: Math.round(v.price * 100), is_listed: Boolean(v.listed), availability: v.stock > 0 ? "available" : "unknown", revision: 0});
        if (listing === false) return;
        if (v.stock > 0) await execute("adjust_stock", {product_id: created.product_id, delta: v.stock, reason: "Opening count"});
      }
      setEditing(null);
      if (activeSection === "catalog-editor") onSectionChange("inventory");
      message.success(existing ? "Product updated." : "Product added.");
      return;
    }
    const product = {
      ...(editing || {}),
      ...v,
      id: existing || `p${timestamp}`,
      storeId: store.id,
      shape: editing?.shape || "box",
      color: editing?.color || "#b9c9a8",
      ink: editing?.ink || "#34513c",
      label: editing?.label || v.name.split(" ")[0].toUpperCase(),
      code: editing?.code || `P-${timestamp.toString().slice(-5)}`,
    };
    setProducts((prev) =>
      existing
        ? prev.map((p) => (p.id === existing ? product : p))
        : [...prev, product],
    );
    if (!existing && v.stock > 0)
      setHistory((prev) => [
        {
          id: `h${Date.now()}`,
          storeId: store.id,
          product: v.name,
          delta: v.stock,
          quantity: v.stock,
          reason: "Opening count",
          actor: sellerName,
          date: "Just now",
        },
        ...prev,
      ]);
    setEditing(null);
    if (activeSection === "catalog-editor") onSectionChange("inventory");
    message.success(
      existing ? "Product updated." : "Product added.",
    );
  };
  const inventory = (
    <>
      <div className="pn-inventory-toolbar">
        <Input
          aria-label="Search inventory"
          prefix={<SearchOutlined />}
          placeholder="Search your inventory"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {editable && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => edit(null)}
          >
            Add product
          </Button>
        )}
      </div>
      <div className="pn-inventory-subnav"><Segmented aria-label="Filter inventory stock" value={stockFilter} onChange={setStockFilter} options={["All", "Low stock", "Out of stock"]}/><Space wrap><Button onClick={() => onSectionChange("movement")} icon={<SwapOutlined />}>Stock movement / Transfer</Button><Button onClick={() => onSectionChange("history")}>Audit history</Button></Space></div>
      <Space wrap className="pn-completion-actions"><Button onClick={() => onSectionChange("attach-product")}>Attach catalog product</Button><Button onClick={() => onSectionChange("shops")}>Your shops</Button></Space>
      <p className="pn-fine">This store only · Available stock excludes active reservation holds.</p>
      <p className="pn-scroll-hint">
        Swipe the table to see stock and actions.
      </p>
      <Table
        rowKey="id"
        pagination={{ pageSize: 6, hideOnSinglePage: true }}
        scroll={{ x: 720 }}
        dataSource={mine}
        locale={{ emptyText: <Empty description="No products in this view" /> }}
        columns={[
          {
            title: "Product",
            dataIndex: "name",
            render: (name, p) => (
              <div className="pn-inventory-product">
                <ProductArt product={p} small />
                <span>
                  <strong>{name}</strong>
                  <small>{p.unit}</small>
                </span>
              </div>
            ),
          },
          { title: "Price", dataIndex: "price", render: peso, align: "right" },
          {
            title: "Stock",
            dataIndex: "stock",
            align: "right",
            render: (v, p) => <span><Tag color={availableQuantity(p, reservations) === 0 ? "red" : availableQuantity(p, reservations) < 10 ? "gold" : "default"}>{availableQuantity(p, reservations)} available</Tag><small className="pn-stock-held">{v} on hand · {heldQuantity(reservations, p.id)} held</small></span>,
          },
          {
            title: "Listed",
            dataIndex: "listed",
            render: (v, p) => (
              <Switch
                aria-label={`List ${p.name}`}
                checked={v}
                disabled={!editable}
                onChange={(checked) =>
                  onCommand ? execute("update_listing", {product_id: p.productId || p.catalogId, price_centavos: Math.round(p.price * 100), is_listed: checked, availability: p.availability || "available", revision: p.revision}) : setProducts((prev) =>
                    prev.map((x) =>
                      x.id === p.id ? { ...x, listed: checked } : x,
                    ),
                  )
                }
              />
            ),
          },
          {
            title: "Actions",
            render: (_, p) => (
              <Space>
                <Button
                  size="small"
                  icon={<SwapOutlined />}
                  disabled={!editable}
                  onClick={() => adjust(p)}
                >
                  Adjust stock
                </Button>
                {editable && (
                  <Button
                    size="small"
                    aria-label={`Edit ${p.name}`}
                    icon={<EditOutlined />}
                    onClick={() => edit(p)}
                  >Edit</Button>
                )}
                <Button size="small" onClick={() => onSectionChange(`listing/${p.id}`)}>Open product</Button>
              </Space>
            ),
          },
        ]}
      />
      <p className="pn-fine">
        Stock is counted in whole sale units. Changes update your
        storefront.
      </p>
    </>
  );
  const saveStore = async values => {
    const creating = activeSection === "add-store";
    if (onCommand) {
      let id = store.id;
      if (creating) {
        const created = await execute("create_shop", {name: values.name}, null);
        if (created === false) return;
        id = created.shop_id;
        const updated = await execute("update_shop", {name: values.name, description: values.description, area: values.area, business_hours: values.hours, is_published: false, revision: 0}, id);
        if (updated === false) return;
        onStoreChange(id);
      } else {
        const updated = await execute("update_shop", {name: values.name, description: values.description, area: values.area, business_hours: values.hours, is_published: store.lifecycle === "published", revision: store.revision}, id);
        if (updated === false) return;
      }
      setStoreRevision(prev => prev + 1); onSectionChange("details");
      message.success(creating ? "Draft shop created. Publish it when you are ready." : "Store details updated.");
      return;
    }
    const id = creating ? crypto.randomUUID() : store.id;
    const initials = values.name.split(/\s+/).map(word => word[0]).join("").slice(0, 2).toUpperCase();
    if (creating) {
      const created = {...values, id, sellerId: "seller-1", lifecycle: "draft", initials, color: "#e5eddf", code: "PANINDA-" + id.slice(0, 8).toUpperCase()};
      setStores(prev => [...prev, created]);
      setTeam(prev => prev.map(member => member.id === "u1" ? {...member, storeIds: [...member.storeIds, id], storeRoles: {...member.storeRoles, [id]: "Owner"}} : member));
      onStoreChange(id);
    } else setStores(prev => prev.map(s => s.id === id ? {...s, ...values, initials} : s));
    setStoreRevision(prev => prev + 1); onSectionChange("details");
    message.success(creating ? "Draft shop created. Publish it when you are ready." : "Store details updated.");
  };
  const details = archived ? <div className="pn-completion-panel"><Tag>Archived · Read only</Tag><h2>{store.name}</h2><p>{store.description}</p><p>{store.area} · {store.hours}</p><p>Editing is unavailable while this shop is archived. History remains available, and an owner can restore it as a draft from Shop status.</p><Space wrap><Button onClick={() => onSectionChange("history")}>View history</Button><Button onClick={() => onSectionChange("shop-lifecycle")}>Open Shop status</Button></Space></div> : <StoreEditor key={store.id + storeRevision} store={store} onSave={saveStore} onCancel={() => onSectionChange("home")}/>;
  if (activeSection === "add-store") return <div className="pn-seller pn-add-store-page">
    <Button type="text" icon={<ArrowLeftOutlined/>} onClick={() => onSectionChange("home")}>Back to your stores</Button>
    <div className="pn-section-heading"><div><h1>Create a shop</h1><p>New shops start as drafts. Add details and photos before publishing.</p></div></div>
    <StoreEditor key={`new-${storeRevision}`} store={null} onSave={saveStore} onCancel={() => onSectionChange("home")}/>
  </div>;
  const teamView = (
    <>
      <div className="pn-results-heading">
        <div>
          <h2>Team</h2>
          <p>Manage access and responsibilities for this store.</p>
        </div>
        {role === "Owner" && !archived && (
          <Button
            icon={<PlusOutlined />}
            onClick={() => {
              setAddingMember(true);
            }}
          >
            Add member
          </Button>
        )}
      </div>
      <div className="pn-team">
        {team.filter(m => m.storeIds?.includes(store.id)).map((m) => (
          <div className="pn-team-member" key={m.id}>
            <Avatar style={{ background: "#e8eee5", color: "#36533b" }}>
              {m.initials}
            </Avatar>
            <div>
              <strong>{m.name}</strong>
              <small>
                Account ID: {m.accountId || "Unavailable"}
              </small>
            </div>
            {role === "Owner" && !archived && (m.storeRoles?.[store.id] || m.role) !== "Owner" ? (
              <Select
                aria-label={`Role for ${m.name}`}
                value={m.storeRoles?.[store.id] || m.role}
                options={["Manager", "Staff"].map((value) => ({
                  value,
                  label: value,
                }))}
                onChange={(value) =>
                  onCommand ? execute("set_member", {user_id: m.accountId || m.id, role: value.toLowerCase()}) : setTeam((prev) =>
                    prev.map((x) =>
                      x.id === m.id ? { ...x, storeRoles: {...x.storeRoles, [store.id]: value} } : x,
                    ),
                  )
                }
              />
            ) : (
              <Tag>{m.storeRoles?.[store.id] || m.role}</Tag>
            )}
            {role === "Owner" && !archived && (m.storeRoles?.[store.id] || m.role) !== "Owner" && (
              <Button
                type="text"
                danger
                onClick={() =>
                  modal.confirm({
                    title: `Remove ${m.name}?`,
                    content:
                      "This removes the member from the current store only. Their other store memberships stay active.",
                    okText: "Remove member",
                    okType: "danger",
                    onOk: () => onCommand ? execute("remove_member", {user_id: m.accountId || m.id}) : setTeam((prev) => prev.map(x => x.id === m.id ? {...x, storeIds: x.storeIds.filter(id => id !== store.id)} : x).filter(x => x.storeIds.length)),
                  })
                }
              >
                Remove
              </Button>
            )}
          </div>
        ))}
      </div>
    </>
  );
  const historyView = (
    <>
      <div className="pn-results-heading">
        <div>
          <h2>History</h2>
          <p>Track stock movements and inventory adjustments.</p>
        </div>
      </div>
      <Table
        rowKey="id"
        pagination={{ pageSize: 8, hideOnSinglePage: true }}
        scroll={{ x: 650 }}
        dataSource={history.filter(h => h.storeId === store.id)}
        columns={[
          { title: "Product", dataIndex: "product" },
          {
            title: "Change",
            dataIndex: "delta",
            align: "right",
            render: (n) => (
              <span className={n > 0 ? "pn-positive" : ""}>
                {n > 0 ? "+" : ""}
                {n}
              </span>
            ),
          },
          { title: "Balance", dataIndex: "quantity", align: "right" },
          { title: "Reason", dataIndex: "reason" },
          { title: "Recorded by", dataIndex: "actor" },
          { title: "When", dataIndex: "date" },
        ]}
      />
    </>
  );
  return (
    <div className={activeSection === "home" ? "pn-seller pn-dashboard-workspace" : activeSection === "store-qr" ? "pn-seller pn-store-qr-workspace" : "pn-seller"}>
      <div className="pn-section-heading">
        <div>
          <h1>{{home:"Seller Home",inventory:"Inventory",details:"Shop details",team:"Team",history:"History",reservations:"Reservations",payments:"Payment QR",movement:"Stock movement", "store-qr":"Store sharing QR"}[activeSection] || "Seller workspace"}</h1>
          <p>{archived ? "Archived workspace · retained history is read only." : activeSection === "home" ? "Choose a task for the selected shop." : "Manage this task for the selected shop."}</p>
        </div>
      </div>
      <div className="pn-store-manager"><label htmlFor="pn-active-store">Store to manage</label><Select id="pn-active-store" aria-label="Store you are managing" value={store.id} options={managedStores.map(s => ({value: s.id, label: `${s.name} · ${s.lifecycle || "published"}`}))} onChange={id => {setEditing(null); setStock(null); setAddingMember(false); setQuery(""); onStoreChange(id);}}/><div className="pn-store-manager-actions"><Button onClick={() => onSectionChange("shops")}>Your shops</Button><Button icon={<PlusOutlined/>} onClick={() => onSectionChange("add-store")}>Add store</Button><Button icon={<EditOutlined/>} onClick={() => onSectionChange("details")}>{archived ? "View shop details" : "Edit shop details"}</Button><Button onClick={() => onSectionChange("shop-lifecycle")}>Shop status</Button><Button onClick={() => onSectionChange("store-qr")}>Store QR code</Button><Button disabled={archived} onClick={() => onSectionChange("payments")}>Seller payment QR</Button></div></div>
      {archived && <Alert type="info" showIcon title="Archived workspace is read only" description="Product, stock, team, and shop edits are unavailable. Owners can restore the shop as a draft from Shop status."/>}
      <div className={["home", "store-qr"].includes(activeSection) ? "pn-seller-shop pn-home-shop-hidden" : "pn-seller-shop"}>
        <div className="pn-store-avatar" style={{ background: store.color }}>
          <ShopOutlined />
        </div>
        <div>
          <h2>{store.name}</h2>
          <p>
            {store.area} · {role}
          </p>
        </div>
        <Tag color={store.open ? "green" : "default"}>{store.open ? "Open" : "Closed"}</Tag>
      </div>
      <section
        className="pn-seller-section"
        aria-label={
          {
            inventory: "Inventory",
            details: "Shop details",
            team: "Team",
            history: "History",
          }[activeSection]
        }
      >
        {
          { home: <SellerHome key={store.id} store={store} stores={managedStores} products={products} reservations={reservations} allReservations={allReservations} history={history} team={team} paymentQR={paymentQR} onNavigate={onSectionChange} onReservation={onOpenReservation} onStoreChange={onStoreChange} onBulkStoreStatus={(storeIds, open) => setStores(current => current.map(item => storeIds.includes(item.id) ? {...item, open} : item))}/>, inventory, "catalog-editor": inventory, details, team: teamView, history: historyView,
            reservations: <Reservations key={store.id} initialId={initialReservationId} seller reservations={reservations.filter(r => r.storeId === store.id)} stores={stores} onAction={onReservationAction} canManage={editable}/>,
            payments: <PaymentSettings value={paymentQR} onChange={onPaymentQRChange} stores={managedStores} disabled={role !== "Owner" || archived}/>,
            "store-qr": <StoreQrPanel key={store.id} store={store}/>,
            movement: archived ? <div className="pn-completion-panel"><Empty description="Stock changes are unavailable for an archived shop"/><Button onClick={() => onSectionChange("history")}>View retained history</Button></div> : <StockMovement key={`${store.id}-movement`} store={store} stores={managedStores} products={products} reservations={reservations} canTransfer={role === "Owner"} onMove={v => onMove(v, role)} onCancel={() => onSectionChange("inventory")}/>,
            "stock-adjustment": archived ? <div className="pn-completion-panel"><Empty description="Stock changes are unavailable for an archived shop"/></div> : <StockMovement key={`${store.id}-adjust`} initialMode="adjust" store={store} stores={managedStores} products={products} reservations={reservations} canTransfer={role === "Owner"} onMove={v => onMove(v, role)} onCancel={() => onSectionChange("inventory")}/>,
            "cross-shop-transfer": archived ? <div className="pn-completion-panel"><Empty description="Transfers are unavailable for an archived shop"/></div> : <StockMovement key={`${store.id}-transfer`} initialMode="transfer" store={store} stores={managedStores} products={products} reservations={reservations} canTransfer={role === "Owner"} onMove={v => onMove(v, role)} onCancel={() => onSectionChange("inventory")}/>
          }[
            activeSection
          ]
        }
      </section>
      <Modal
        title={editing?.id ? "Edit product" : "Add product"}
        open={activeSection === "catalog-editor" || !!editing}
        onCancel={() => activeSection === "catalog-editor" ? onSectionChange("inventory") : setEditing(null)}
        footer={null}
        destroyOnHidden
      >
        <Form
          name="pn-product"
          form={form}
          layout="vertical"
          initialValues={editing?.id ? undefined : {category: "Pantry", price: 1, stock: 0, unit: "1 pack", listed: true}}
          onFinish={(values) => saveProduct(values, Date.now())}
        >
          <Form.Item
            name="name"
            label="Product name"
            rules={[{ required: true, whitespace: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="category"
            label="Category"
            rules={[{ required: true }]}
          >
            <Select
              options={categories
                .slice(1)
                .map((value) => ({ value, label: value }))}
            />
          </Form.Item>
          <Form.Item
            name="unit"
            label="Sale unit"
            rules={[{ required: true, whitespace: true }]}
          >
            <Input placeholder="e.g. 1 kg bag" />
          </Form.Item>
          <div className="pn-form-columns">
            <Form.Item
              name="price"
              label="Price (PHP)"
              rules={[{ required: true }]}
            >
              <InputNumber min={0.01} max={1000000} precision={2} />
            </Form.Item>
            {!editing?.id && (
              <Form.Item
                name="stock"
                label="Opening stock"
                rules={[{ required: true }]}
              >
                <InputNumber min={0} max={1000000000} precision={0} />
              </Form.Item>
            )}
          </div>
          <Form.Item
            name="listed"
            label="Show in storefront"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
          {editing?.id && (
            <div className="pn-reference-photos">
              <h3>
                Reference photos 
              </h3>
              <Upload
                listType="picture-card"
                accept="image/*"
                maxCount={8}
                fileList={photos[editing.id] || []}
                onChange={({ fileList }) =>
                  setPhotos((prev) => ({ ...prev, [editing.id]: fileList }))
                }
                beforeUpload={(file) => {
                  if (!file.type.startsWith("image/")) {
                    message.error("Choose an image file.");
                    return Upload.LIST_IGNORE;
                  }
                  if (file.size > 5 * 1024 * 1024) {
                    message.error("Use an image under 5 MB.");
                    return Upload.LIST_IGNORE;
                  }
                  return false;
                }}
              >
                <span>
                  <UploadOutlined />
                  <br />
                  Add photo
                </span>
              </Upload>
              <p className="pn-fine">
                Add up to 8 reference images, each under 5 MB.
              </p>
            </div>
          )}
          <Button block type="primary" htmlType="submit">
            Save product
          </Button>
        </Form>
      </Modal>
      <Modal
        title={`Adjust stock · ${stock?.name || ""}`}
        open={!!stock}
        onCancel={() => setStock(null)}
        footer={null}
        destroyOnHidden
      >
        <p className="pn-stock-current">
          Current balance: <strong>{stock?.stock} units</strong>
        </p>
        <Form
          name="pn-stock"
          form={stockForm}
          layout="vertical"
          onFinish={async (v) => {
            const quantity = stock.stock + v.delta;
            if (quantity < heldQuantity(reservations, stock.id) || quantity > 1000000000) {
              stockForm.setFields([
                {
                  name: "delta",
                  errors: [
                    "Stock must cover reservation holds and stay below 1,000,000,000.",
                  ],
                },
              ]);
              return;
            }
            if (onCommand) {
              const result = await execute("adjust_stock", {product_id: stock.productId || stock.catalogId, delta: v.delta, reason: v.reason});
              if (result === false) return;
              setStock(null);
              message.success("Stock updated and movement recorded.");
              return;
            }
            setProducts((prev) =>
              prev.map((p) =>
                p.id === stock.id ? { ...p, stock: quantity } : p,
              ),
            );
            setHistory((prev) => [
              {
                id: `h${Date.now()}`,
                storeId: store.id,
                product: stock.name,
                delta: v.delta,
                quantity,
                reason: v.reason,
                actor: `${sellerName} (${role})`,
                date: "Just now",
              },
              ...prev,
            ]);
            setStock(null);
            message.success("Stock updated and movement recorded.");
          }}
        >
          <Form.Item
            name="delta"
            label="Quantity change"
            rules={[
              { required: true, message: "Enter a whole number." },
              {
                validator: (_, v) =>
                  v === 0
                    ? Promise.reject(new Error("Enter a nonzero change."))
                    : Promise.resolve(),
              },
            ]}
          >
            <InputNumber
              precision={0}
              min={-1000000000}
              max={1000000000}
              placeholder="e.g. 5 or -2"
              style={{ width: "100%" }}
            />
          </Form.Item>
          <Form.Item name="reason" label="Reason" rules={[{ required: true }]}>
            <Select
              options={[
                "Restock",
                "Count correction",
                "Damaged item",
                "Expired item",
                "Other",
              ].map((value) => ({ value, label: value }))}
            />
          </Form.Item>
          <Button block type="primary" htmlType="submit">
            Record adjustment
          </Button>
        </Form>
      </Modal>
      <Modal
        title="Add a team member"
        open={addingMember}
        onCancel={() => setAddingMember(false)}
        footer={null}
        destroyOnHidden
      >
        <TeamMemberForm key={store.id} team={team} storeId={store.id} onAdd={members => {setTeam(members); setAddingMember(false); message.success("Team member added to this store.");}} onAddAccount={onCommand ? async values=>{const result=await execute("set_member",{user_id:values.accountId.trim(),role:values.role.toLowerCase()});if(result!==false){setAddingMember(false);message.success("Team member added to this store.")}} : null}/>
      </Modal>
    </div>
  );
}
