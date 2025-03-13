import React from "react";
import { Dropdown, Badge, Button, Menu, Card } from "antd";
import { BellOutlined } from "@ant-design/icons";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";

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

const AdminNotificationsBox = ({ notifications }) => {
  const navigate = useNavigate();

  const latestNotifications = notifications.slice(0, 5);

  const menu = (
    <NotificationContainer title="Notifications">
      {notifications.length > 0 ? (
        <>
          <Menu>
            {latestNotifications.map((n) => (
              <Menu.Item key={n.id}>{n.message}</Menu.Item>
            ))}
          </Menu>
          {notifications.length > 5 && (
            <div style={{ textAlign: "center", padding: "8px" }}>
              <Button type="link" onClick={() => navigate("/admin/notifications")}>
                View More
              </Button>
            </div>
          )}
        </>
      ) : (
        <p style={{ textAlign: "center", color: "#999", margin: 0 }}>No Notifications</p>
      )}
    </NotificationContainer>
  );

  return (
    <Dropdown overlay={menu} placement="bottomRight" trigger={["click"]}>
      <Badge count={notifications.length} offset={[5, 0]}>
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
