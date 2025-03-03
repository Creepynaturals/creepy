import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Layout, Avatar, Dropdown, Menu, Button, Badge } from "antd";
import {
  UserOutlined,
  SettingOutlined,
  CreditCardOutlined,
  LogoutOutlined,
  BellOutlined,
  ShoppingCartOutlined,
  MenuOutlined, // Changed from DoubleLeftOutlined for mobile menu
} from "@ant-design/icons";
import styled from "styled-components";
import { useLogoutUserMutation } from "../../Slices/UserApi";
import { Userlogout } from "../../Slices/UserSlice";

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
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => {
    if (isMobile) {
      setDrawerVisible(true);
    } else {
      setCollapsed(!collapsed);
    }
  };

  const [notifications] = useState([
    { id: 1, message: "New order received" },
    { id: 2, message: "Payment successfully processed" },
    { id: 3, message: "System update available" },
  ]);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [logoutUser] = useLogoutUserMutation();

  // Get user from Redux store
  const user = useSelector((state) => state.userAuth?.userInfo);

  const handleLogout = async () => {
    try {
      await logoutUser().unwrap();
      dispatch(Userlogout());
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <AppBar blur>
      <Toolbar>
        {/* Sidebar Toggle Button */}
        <Button
          type="text"
          icon={<MenuOutlined style={{ fontSize: "18px" }} />}
          onClick={toggleSidebar}
        />

        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          {/* Cart Icon (Only visible if user is logged in) */}
          {user && (
            <Button
              type="text"
              shape="circle"
              icon={
                <Badge count={3} offset={[5, 0]}>
                  {" "}
                  {/* Example cart count */}
                  <ShoppingCartOutlined
                    style={{ fontSize: "18px", color: "#555" }}
                  />
                </Badge>
              }
              onClick={() => navigate("/cart")}
            />
          )}

          {/* Notifications Dropdown */}
          <Dropdown
            overlay={
              <Menu>
                {notifications.map((n) => (
                  <Menu.Item key={n.id}>{n.message}</Menu.Item>
                ))}
              </Menu>
            }
            placement="bottomRight"
          >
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

          {/* User Profile Dropdown */}
          <Dropdown
            overlay={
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
                <Menu.Item
                  key="logout"
                  icon={<LogoutOutlined />}
                  onClick={handleLogout}
                >
                  Log Out
                </Menu.Item>
              </Menu>
            }
            placement="bottomRight"
          >
            {/* Display User Avatar or First Letter of Name */}
            <Avatar
              style={{
                backgroundColor: "#87d068",
                cursor: "pointer",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
              }}
              src={user?.profileImage || undefined} // Ensure undefined if no image
            >
              {!user?.profileImage && user?.username
                ? user.username.charAt(0).toUpperCase()
                : null}
            </Avatar>
          </Dropdown>
        </div>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
