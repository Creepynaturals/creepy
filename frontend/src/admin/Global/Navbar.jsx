import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Layout, Avatar, Dropdown, Menu, Button, Badge } from "antd";
import {
  UserOutlined,
  SettingOutlined,
  CreditCardOutlined,
  LogoutOutlined,
  BellOutlined,
  DoubleLeftOutlined, // Import Menu icon
} from "@ant-design/icons";
import styled from "styled-components";
import { useLogoutadminMutation } from "../../Slices/AdminApi";
import { adminlogout } from "../../Slices/AdminSlice";

const { Header } = Layout;

// Styled Components
const AppBar = styled(Header)`
  background: transparent;
  color: ${({ theme }) => theme?.token?.colorText || "#000"};
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  border-radius: 8px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  position: sticky;
  top: 0;
  z-index: 1000;
  ${({ blur }) =>
    blur &&
    `
    backdrop-filter: blur(10px);
    background: rgba(255, 255, 255, 0.85);
  `}
`;

const Toolbar = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 56px;
  padding: 12px 24px;
`;

const Navbar = ({ collapsed, setCollapsed, setDrawerVisible }) => {
  const [notifications] = useState([
    { id: 1, message: "New order received" },
    { id: 2, message: "Payment successfully processed" },
    { id: 3, message: "System update available" },
  ]);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [logoutAdmin] = useLogoutadminMutation();

  const handleLogout = async () => {
    try {
      await logoutAdmin().unwrap();
      dispatch(adminlogout());
      navigate("/admin/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const notificationsMenu = (
    <Menu style={{ width: 250 }}>
      {notifications.length > 0 ? (
        notifications.map((notification) => (
          <Menu.Item key={notification.id}>{notification.message}</Menu.Item>
        ))
      ) : (
        <Menu.Item disabled>No new notifications</Menu.Item>
      )}
    </Menu>
  );

  const userMenu = (
    <Menu>
      <Menu.Item key="profile" icon={<UserOutlined />}>
        My Profile
      </Menu.Item>
      <Menu.Item key="settings" icon={<SettingOutlined />}>
        Settings
      </Menu.Item>
      <Menu.Item key="billing" icon={<CreditCardOutlined />}>
        Billing
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item key="logout" icon={<LogoutOutlined />} onClick={handleLogout}>
        Log Out
      </Menu.Item>
    </Menu>
  );

  return (
    <AppBar blur>
      <Toolbar>
        {/* Sidebar Toggle Button */}
        <Button
          type="text"
          icon={<DoubleLeftOutlined style={{ fontSize: "18px" }} />}
          onClick={() => {
            if (window.innerWidth < 768) {
              setDrawerVisible(true); // Open the sidebar drawer on mobile
            } else {
              setCollapsed(!collapsed);
            }
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <Dropdown overlay={notificationsMenu} placement="bottomRight">
            <Badge count={notifications.length} offset={[5, 0]}>
              <Button
                type="text"
                shape="circle"
                icon={
                  <BellOutlined style={{ fontSize: "18px", color: "#555" }} />
                }
              />
            </Badge>
          </Dropdown>

          <Dropdown overlay={userMenu} placement="bottomRight">
            <Avatar
              style={{
                backgroundColor: "#87d068",
                cursor: "pointer",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
              }}
              icon={<UserOutlined />}
            />
          </Dropdown>
        </div>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
