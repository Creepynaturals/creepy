import React from "react";
import { Dropdown, Badge, Button, Menu, Card } from "antd";
import { BellOutlined } from "@ant-design/icons";
import styled from "styled-components";
import { useGetUserNotificationsQuery } from "../../../../frontend/src/Slices/UserApi";


const NotificationContainer = styled(Card)`
  width: 100%;
  max-width: 300px;
  min-width: 250px;
  max-height: 250px;
  overflow-y: auto;
  @media (max-width: 480px) {
    max-width: 250px;
    min-width: 200px;
  }
`;

const NotificationBox = ({ notifications }) => {
  const menu = (
    <NotificationContainer title="Notifications">
      {notifications.length > 0 ? (
        <Menu>
          {notifications.map((n) => (
            <Menu.Item key={n.id}>{n.message}</Menu.Item>
          ))}
        </Menu>
      ) : (
        <p style={{ textAlign: "center", color: "#999", margin: 0 }}>
          No Notifications
        </p>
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

export default NotificationBox;
