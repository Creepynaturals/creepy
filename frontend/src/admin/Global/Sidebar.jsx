import React, { useState, useEffect } from "react";
import { Layout, Menu, Button, Drawer, message } from "antd";
import {
  DashboardOutlined,
  UserOutlined,
  AppstoreOutlined,
  BookOutlined,
  LogoutOutlined,
  GiftOutlined,
  SettingOutlined,
  CreditCardOutlined,
  YoutubeOutlined,
  QuestionOutlined,
} from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useLogoutadminMutation } from "../../../../frontend/src/Slices/AdminApi";
import { adminlogout } from "../../../../frontend/src/Slices/AdminSlice";
const { Sider } = Layout;

const Sidebar = ({
  collapsed,
  setCollapsed,
  setDrawerVisible,
  drawerVisible,
}) => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [hoveredKey, setHoveredKey] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const selectedKey = location.pathname;

  const dispatch = useDispatch();
  const [logoutAdmin] = useLogoutadminMutation();

  const handleLogout = async () => {
    try {
      await logoutAdmin().unwrap();
      dispatch(adminlogout());
      message.success("Logged out successfully"); // Show success message
      navigate("/admin/login"); // Redirect to login page
    } catch (error) {
      console.error("Logout failed:", error);
      message.error("Logout failed. Please try again."); // Show error message
    }
  };

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) setCollapsed(true);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [setCollapsed]);

  const handleMenuClick = (e) => {
    navigate(e.key);
    if (isMobile) setDrawerVisible(false);
  };

  const menuItems = [
    { key: "/admin", icon: <DashboardOutlined />, label: "Dashboard" },
    { key: "/admin/user", icon: <UserOutlined />, label: "Users" },
    { key: "/admin/course", icon: <BookOutlined />, label: "Course" },
    { key: "/admin/category", icon: <AppstoreOutlined />, label: "Category" },
    {
      key: "/admin/coupon",
      icon: <GiftOutlined />,
      label: "Coupon",
    },
    {
      key: "/admin/payments",
      icon: <CreditCardOutlined />,
      label: "Payment",
    },
    {
      key: "/admin/website",
      icon: <YoutubeOutlined />,
      label: "Website Content",
    },
    {
      key: "/admin/enquiry", // Add the new Settings tab
      icon: <QuestionOutlined />,
      label: "Enquiries",
    },
    {
      key: "/admin/settings", // Add the new Settings tab
      icon: <SettingOutlined />,
      label: "Settings",
    },
  ];

  const SidebarContent = (
    <div
      style={{
        height: "100%",
        background: "#0c0847",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{
          height: "50px",
          margin: "16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          
        }}
      >
        <img
          src="https://creepysnaturalcare.com/wp-content/uploads/2019/12/creppy-logo-1.png"
          alt="Brand Logo"
          style={{
            height: isMobile ? "24px" : "36px",
            transition: "height 0.3s ease",
          }}
        />
      </div>

      <Menu
        mode="inline"
        selectedKeys={[selectedKey]}
        onClick={handleMenuClick}
        style={{  background: "#0c0847", borderRight: "none" }}
      >
        {menuItems.map((item) => (
          <Menu.Item
            key={item.key}
            icon={item.icon}
            style={{
              color: selectedKey === item.key ? "blue" : "white",
              backgroundColor:
                selectedKey === item.key
                  ? "lavender"
                  : hoveredKey === item.key
                  ? "lavender"
                  : "transparent",
              borderRadius: "8px",
              transition: "background-color 0.3s ease, color 0.3s ease",
            }}
            onMouseEnter={() => setHoveredKey(item.key)}
            onMouseLeave={() => setHoveredKey(null)}
          >
            {item.label}
          </Menu.Item>
        ))}
      </Menu>

      <div style={{ padding: "16px", marginTop: "auto" }}>
        <Button
          type="primary"
          danger
          icon={<LogoutOutlined />}
          onClick={handleLogout}
          block={!collapsed}
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {!collapsed && "Logout"}
        </Button>
      </div>
    </div>
  );

  return isMobile ? (
    <Drawer
      placement="left"
      closable
      onClose={() => setDrawerVisible(false)}
      open={drawerVisible}
      bodyStyle={{ padding: 0 }}
    >
      {SidebarContent}
    </Drawer>
  ) : (
    <Sider
      collapsible
      collapsed={collapsed}
      trigger={null}
      style={{
        overflow: "auto",
        height: "100vh",
        position: "fixed",
        left: 0,
        top: 0,
        bottom: 0,
        zIndex: 1,
      }}
    >
      {SidebarContent}
    </Sider>
  );
};

export default Sidebar;
