import React, { useState, useEffect } from "react";
import { Dropdown, Badge, Button, Menu, Card } from "antd";
import { BellOutlined, EyeOutlined } from "@ant-design/icons";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { useMarkNotificationAsReadMutation } from "../../../../frontend/src/Slices/AdminApi";

const NotificationContainer = styled(Card)`
  width: 100%;
  max-width: 300px;
  min-width: 250px;
  max-height: 300px;
  overflow-y: auto;
  @media (max-width: 480px) {
    max-width: 250px;
    min-width: 200px;
  }
`;

const AdminNotificationsBox = ({ notifications: initialNotifications }) => {
  const [notifications, setNotifications] = useState([]);
  const [markAsRead] = useMarkNotificationAsReadMutation();
  const navigate = useNavigate();

  useEffect(() => {
    if (initialNotifications) {
      setNotifications(initialNotifications);
    }
  }, [initialNotifications]);

  const unreadNotifications = notifications.filter(n => !n.isRead);
  const latestNotifications = unreadNotifications.slice(0, 6);

  const handleClearAll = () => {
    setNotifications([]);
  };

  const handleViewMore = () => {
    navigate("/admin/notifications");
    document.body.click();
  };


  const handleMarkAsRead = async (id) => {
    console.log("Attempting to mark as read:", id);

    try {
      const result = await markAsRead(id).unwrap();
      console.log("Mark as read successful:", result);

      setNotifications((prev) =>
        prev.map((n) =>
          n._id === id ? { ...n, isRead: true } : n
        )
      );

    } catch (err) {
      console.error("Failed to mark as read:", err);
    }
  };

  const menu = (
    <NotificationContainer title="Notifications" bordered={false}>
      {unreadNotifications.length > 0 ? (
        <>
          <Menu>
            {latestNotifications.map((n) => (
              <Menu.Item key={n._id}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    width: "100%",
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      flex: 1,
                      wordBreak: "break-word",
                      whiteSpace: "normal",
                      lineHeight: 1.4,
                      cursor: "pointer",
                    }}
                    onClick={() => {
                      if (!n.isRead) handleMarkAsRead(n._id);
                      navigate("/admin/notifications");
                      document.body.click();
                    }}
                  >
                    {n.message}
                  </div>

                  {!n.isRead && (
                    <EyeOutlined
                      style={{
                        color: "#52c41a",
                        fontSize: "16px",
                        marginTop: 4,
                        cursor: "pointer",
                        flexShrink: 0,
                      }}
                      onClick={() => {
                        handleMarkAsRead(n._id);
                      }}
                    />
                  )}
                </div>
              </Menu.Item>
            ))}
          </Menu>
        </>
      ) : (
        <p style={{ textAlign: "center", color: "#999", margin: 0 }}>No Notifications</p>
      )}
    </NotificationContainer>
  );

  return (
    <Dropdown
      overlay={menu}
      placement="bottomRight"
      trigger={["click"]}
      arrow
    >
      <Badge count={unreadNotifications.filter(n => !n.isRead).length} offset={[5, 0]}>
        <Button
          type="text"
          shape="circle"
          icon={<BellOutlined style={{ fontSize: "18px", color: "white" }} />}
          style={{
            width: 40,
            height: 40,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        />
      </Badge>
    </Dropdown>
  );
};

export default AdminNotificationsBox;
