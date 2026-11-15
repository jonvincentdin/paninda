import { Avatar, Button, Dropdown } from "antd";
import {
  AppstoreOutlined,
  HomeOutlined,
  EllipsisOutlined,
  FileTextOutlined,
  LogoutOutlined,
  HistoryOutlined,
  SettingOutlined,
  QrcodeOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import ThemeToggle from "./ThemeToggle.jsx";
import Brand from "./Brand.jsx";
import NotificationDropdown from "./NotificationDropdown.jsx";

export default function SellerView({
  sellerUser = { name: "Jamie Cruz" },
  role = "Owner",
  onSignOut,
  section,
  onSectionChange,
  notifications,
  onReadNotification,
  onReadAllNotifications,

  children,
}) {
  const nav = [
    {key: "home", label: "Home", icon: <HomeOutlined/>},
    {key: "shops", label: "Your shops", icon: <SettingOutlined/>},
    { key: "inventory", label: "Inventory", icon: <AppstoreOutlined /> },
    { key: "reservations", label: "Reservations", icon: <FileTextOutlined /> },
    { key: "pos", label: "POS", icon: <QrcodeOutlined /> },
    { key: "sales", label: "Sales", icon: <HistoryOutlined /> },
    { key: "team", label: "Team", icon: <TeamOutlined /> },
  ];
  return (
    <>
      <header className="pn-header pn-seller-header">
        <div className="pn-header-inner">
          <button
            className="pn-brand-button"
            aria-label="Paninda seller home"
            onClick={() => onSectionChange("home")}
          >
            <Brand />
          </button>
          <nav aria-label="Seller navigation">
            {nav.map((item) => (
              <button
                key={item.key}
                className={(section === "movement" ? "inventory" : section === "payments" ? "details" : section) === item.key ? "active" : ""}
                aria-current={(section === "movement" ? "inventory" : section === "payments" ? "details" : section) === item.key ? "page" : undefined}
                onClick={() => onSectionChange(item.key)}
              >
                {item.label}
              </button>
            ))}
          </nav>
          <div className="pn-seller-identity">
            <ThemeToggle/>
            <NotificationDropdown notifications={notifications} role="seller" onOpen={(destination) => onSectionChange(destination.replace(/^seller\//, ""))} onRead={onReadNotification} onReadAll={onReadAllNotifications} onPreferences={() => onSectionChange("notification-settings")}/>
            <Dropdown trigger={["click"]} menu={{items:[{key:"details",label:"Shop details"},{key:"shop-lifecycle",label:"Shop status"},{key:"store-qr",label:"Store QR"},{key:"payments",label:"Payment QR"},{key:"history",label:"Stock history"},{key:"attach-product",label:"Attach catalog product"},{key:"ownership",label:"Ownership transfer"},{key:"reservation-review",label:"Review reservation"},{key:"payment-review",label:"Review payment proof"},{key:"messages",label:"Messages"},{key:"drafts",label:"Drafts"},{key:"settings",label:"Account settings"}],onClick:({key})=>onSectionChange(key)}}><Button type="text" aria-label="More seller pages" icon={<EllipsisOutlined/>}/></Dropdown>
            <Avatar
              size={34}
              style={{ background: "#e8f2ec", color: "#246647" }}
            >
              {sellerUser.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)}
            </Avatar>
            <span>
              <strong>{sellerUser.name}</strong>
              <small>{role}</small>
            </span>
            <Button
              type="text"
              aria-label="Sign out seller"
              icon={<LogoutOutlined />}
              onClick={onSignOut}
            />
          </div>
        </div>
      </header>

      <main className="pn-main pn-seller-main" id="pn-main" tabIndex={-1}>
        {children}
      </main>
      <footer className="pn-footer pn-seller-footer">
        <span>Paninda for sellers</span>
        <p>Inventory, reservations and your neighborhood stores.</p>
      </footer>
      <nav className="pn-bottom-nav" aria-label="Seller mobile navigation">
        {nav.filter(item => ["home", "inventory", "reservations", "pos"].includes(item.key)).map((item) => (
          <button
            key={item.key}
            className={(section === "movement" ? "inventory" : section === "payments" ? "details" : section) === item.key ? "active" : ""}
            aria-current={(section === "movement" ? "inventory" : section === "payments" ? "details" : section) === item.key ? "page" : undefined}
            onClick={() => onSectionChange(item.key)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
        <Dropdown trigger={["click"]} placement="topRight" menu={{items: [{key: "shops", label: "Your shops"}, {key: "sales", label: "Sales"}, {key: "team", label: "Team"}, {key: "add-store", label: "Add store"}, {key: "details", label: "Shop details"}, {key: "shop-lifecycle", label: "Shop status"}, {key: "store-qr", label: "Store QR code"}, {key: "history", label: "Stock history"}, {key: "payments", label: "Payment QR"}, {key: "reservation-review", label: "Review reservation"}, {key: "payment-review", label: "Review payment proof"}, {key: "messages", label: "Messages"}, {key: "drafts", label: "Drafts"}, {key: "settings", label: "Account settings"}], onClick: ({key}) => onSectionChange(key)}}>
          <button className={["add-store", "details", "store-qr", "history", "payments"].includes(section) ? "active" : ""} aria-label="More store tools"><EllipsisOutlined/><span>More</span></button>
        </Dropdown>
      </nav>
    </>
  );
}
