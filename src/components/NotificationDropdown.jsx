import { Badge, Button, Dropdown, Empty } from "antd";
import { BellOutlined, CheckOutlined, SettingOutlined } from "@ant-design/icons";

export default function NotificationDropdown({
  notifications = [],
  role = "customer",
  onOpen,
  onRead,
  onReadAll,
  onPreferences,
}) {
  const items = notifications.filter((item) => item.role === role);
  const unread = items.filter((item) => !item.read).length;

  const panel = (
    <section className="pn-notification-dropdown" aria-label="Notifications">
      <header>
        <div>
          <strong>Notifications</strong>
          <span>{unread ? `${unread} unread` : "All caught up"}</span>
        </div>
        <Button type="text" size="small" icon={<CheckOutlined />} disabled={!unread} onClick={onReadAll}>Mark all read</Button>
      </header>
      <div className="pn-notification-dropdown-list">
        {items.length ? items.map((item) => (
          <button
            key={item.id}
            className={item.read ? "" : "unread"}
            onClick={() => {
              onRead(item.id);
              onOpen(item.destination);
            }}
          >
            <span className="pn-notification-dot" aria-hidden="true" />
            <span>
              <strong>{item.title}</strong>
              <small>{item.detail}</small>
              <time>{item.time}</time>
            </span>
          </button>
        )) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No notifications" />}
      </div>
      <Button type="text" block icon={<SettingOutlined />} onClick={onPreferences}>Notification preferences</Button>
    </section>
  );

  return (
    <Dropdown trigger={["click"]} placement="bottomRight" classNames={{ root: "pn-notification-overlay" }} popupRender={() => panel}>
      <Badge count={unread} size="small" offset={[-3, 4]}>
        <Button type="text" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} icon={<BellOutlined />} />
      </Badge>
    </Dropdown>
  );
}
