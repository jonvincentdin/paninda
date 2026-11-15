import { Avatar, Button, Dropdown, Modal, Tooltip } from "antd";
import {
  ArrowRightOutlined,
  HeartOutlined,
  HomeOutlined,
  AppstoreOutlined,
  ScanOutlined,
  ShoppingOutlined,
  FileTextOutlined,
  ShopOutlined,
  UserOutlined,
  EllipsisOutlined,
} from "@ant-design/icons";
import ThemeToggle from "./ThemeToggle.jsx";
import Brand from "./Brand.jsx";
import NotificationDropdown from "./NotificationDropdown.jsx";

export default function CustomerView({
  page,
  navigate,
  user,
  savedCount,
  cartCount,
  onScan,
  notifications,
  onReadNotification,
  onReadAllNotifications,

  children,
}) {
  const nav = [
    { key: "home", label: "Home", icon: <HomeOutlined /> },
    { key: "browse", label: "Browse", icon: <AppstoreOutlined /> },
    { key: "stores", label: "Stores", icon: <ShopOutlined /> },
    { key: "saved", label: "Saved Stores", icon: <HeartOutlined /> },
    { key: "reservations", label: "Reservations", icon: <FileTextOutlined /> },
  ];
  return (
    <>
      <header className="pn-header">
        <div className="pn-header-inner">
          <button
            className="pn-brand-button"
            onClick={() => navigate("home")}
            aria-label="Paninda customer home"
          >
            <Brand />
          </button>
          <nav aria-label="Customer navigation">
            {nav.map((item) => (
              <button
                key={item.key}
                className={page === item.key ? "active" : ""}
                onClick={() => navigate(item.key)}
                aria-current={page === item.key ? "page" : undefined}
              >
                {item.label}
                {item.key === "saved" && savedCount > 0 && (
                  <span className="pn-count">{savedCount}</span>
                )}
              </button>
            ))}
          </nav>
          <div className="pn-header-actions">
            <ThemeToggle/>
            <NotificationDropdown notifications={notifications} role="customer" onOpen={navigate} onRead={onReadNotification} onReadAll={onReadAllNotifications} onPreferences={() => navigate("notification-settings")}/>
            <Dropdown trigger={["click"]} menu={{items:[{key:"purchases",label:"Purchase history"},{key:"messages",label:"Messages"},{key:"settings",label:"Settings"},{key:"about",label:"About Paninda"}],onClick:({key})=>navigate(key)}}><Button type="text" className="pn-completion-desktop-action" aria-label="More pages" icon={<EllipsisOutlined/>}/></Dropdown>
            <Button className="pn-bag-button" aria-label={`Reservation bag, ${cartCount} items`} icon={<ShoppingOutlined />} onClick={() => navigate("checkout")}>{cartCount || "Bag"}</Button>
            <Tooltip title="Scan a product">
              <Button
                type="text"
                aria-label="Scan a product"
                icon={<ScanOutlined />}
                onClick={onScan}
              />
            </Tooltip>
            <Button
              type={user ? "text" : "primary"}
              className="pn-account-button"
              aria-label={user ? "Open account" : "Sign in"}
              icon={
                user ? (
                  <Avatar
                    size={28}
                    style={{ background: "#e8f2ec", color: "#246647" }}
                  >
                    {user.name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)}
                  </Avatar>
                ) : (
                  <UserOutlined />
                )
              }
              onClick={() => navigate("account")}
            >
              {user ? user.name.split(" ")[0] : "Sign in"}
            </Button>
          </div>
        </div>
      </header>

      <main className="pn-main" id="pn-main" tabIndex={-1}>
        {children}
      </main>
      <footer className="pn-footer">
        <div>
          <Brand />
          <span>Your neighborhood, a little closer.</span>
        </div>
        <p>Find what you need. Pick it up nearby.</p>
        <Button
          type="link"
          onClick={() =>
            Modal.info({
              title: "About Paninda",
              content:
                "Discover neighborhood stores, reserve essentials for pickup, and keep track of your reservations. Sellers manage their stores, inventory and pickup requests in one place.",
            })
          }
        >
          About Paninda <ArrowRightOutlined />
        </Button>
      </footer>
      <nav className="pn-bottom-nav" aria-label="Customer mobile navigation">
        {[
          ...nav.filter(item => item.key !== "saved"),

        ].map((item) => (
          <button
            key={item.key}
            className={page === item.key ? "active" : ""}
            aria-current={page === item.key ? "page" : undefined}
            onClick={() => navigate(item.key)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
        <Dropdown trigger={["click"]} placement="topRight" menu={{items:[{key:"account",label:"Account"},{key:"saved",label:"Saved Stores"},{key:"purchases",label:"Purchases"},{key:"messages",label:"Messages"},{key:"settings",label:"Settings"},{key:"about",label:"About"}],onClick:({key})=>navigate(key)}}><button aria-label="More customer pages"><EllipsisOutlined/><span>More</span></button></Dropdown>
      </nav>
    </>
  );
}
