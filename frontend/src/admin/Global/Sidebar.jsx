import React, { useState, useEffect } from "react";
import { Layout, Menu, Drawer, Button } from "antd";
import { CloseOutlined } from "@ant-design/icons";
import {
  MenuOutlined,
  DashboardOutlined,
  UserOutlined,
  AppstoreOutlined,
  BookOutlined,
} from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";

const { Sider } = Layout;

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(
    localStorage.getItem("sidebarCollapsed") === "true"
  );
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedKey, setSelectedKey] = useState(
    localStorage.getItem("selectedTab") || "/admin"
  );

  // Update selected tab based on the route
  useEffect(() => {
    setSelectedKey(location.pathname);
    localStorage.setItem("selectedTab", location.pathname);
  }, [location.pathname]);

  // Handle window resize for mobile view
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => {
    const newState = !collapsed;
    setCollapsed(newState);
    localStorage.setItem("sidebarCollapsed", newState);
  };

  const handleMenuClick = (e) => {
    setSelectedKey(e.key);
    localStorage.setItem("selectedTab", e.key);
    navigate(e.key);
    if (isMobile) setDrawerVisible(false); // Close drawer on mobile
  };

  const menuItems = [
    {
      key: "/admin",
      icon: <DashboardOutlined />,
      label: "Dashboard",
    },
    {
      key: "/admin/user",
      icon: <UserOutlined />,
      label: "Users",
    },
    {
      key: "/admin/category",
      icon: <AppstoreOutlined />,
      label: "Category",
    },
    {
      key: "/admin/course",
      icon: <BookOutlined />,
      label: "Course",
    },
  ];

  // For mobile view: Drawer (Sidebar in mobile)
  if (isMobile) {
    return (
      <>
        <Button
          type="text"
          icon={<MenuOutlined />}
          onClick={() => setDrawerVisible(true)}
          style={{ fontSize: "18px", margin: "16px" }}
        />

        <Drawer
          title={
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <img
                src="https://creepysnaturalcare.com/wp-content/uploads/2019/12/creppy-logo-d-1.png"
                alt="MyApp Logo"
                style={{
                  height: collapsed ? "32px" : "48px",
                  transition: "height 0.3s",
                }}
              />
              <CloseOutlined
                onClick={() => setDrawerVisible(false)}
                style={{ cursor: "pointer", fontSize: "16px" }}
              />
            </div>
          }
          placement="left"
          closable={false}
          onClose={() => setDrawerVisible(false)}
          open={drawerVisible}
          bodyStyle={{ padding: 0, background: "#ffffff" }}
        >
          <Menu
            mode="inline"
            selectedKeys={[selectedKey]}
            onClick={handleMenuClick}
            style={{ background: "#ffffff", borderRight: "none" }}
          >
            {menuItems.map((item) => (
              <Menu.Item
                key={item.key}
                icon={React.cloneElement(item.icon, {
                  style: {
                    color: selectedKey === item.key ? "#ffffff" : "black",
                  },
                })}
                style={{
                  backgroundColor:
                    selectedKey === item.key ? "#7367f0" : "transparent",
                  color: selectedKey === item.key ? "#ffffff" : "black",
                  fontWeight: selectedKey === item.key ? "bold" : "normal",
                }}
              >
                {item.label}
              </Menu.Item>
            ))}
          </Menu>
        </Drawer>
      </>
    );
  }

  // For desktop view: Sidebar (Sider in desktop)
  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={setCollapsed}
      style={{
        height: "100vh",
        background: "#ffffff",
        transition: "width 0.3s",
        borderRight: "1px solid #e6e6e6",
      }}
    >
      <div
        className="logo"
        style={{
          height: "50px",
          margin: "16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <img
          src="https://creepysnaturalcare.com/wp-content/uploads/2019/12/creppy-logo-d-1.png"
          alt="MyApp Logo"
          style={{
            height: collapsed ? "24px" : "36px", // Smaller logo sizes
            transition: "height 0.3s",
          }}
        />
      </div>

      <Menu
        mode="inline"
        selectedKeys={[selectedKey]}
        onClick={handleMenuClick}
        style={{ background: "#ffffff", borderRight: "none" }}
      >
        {menuItems.map((item) => (
          <Menu.Item
            key={item.key}
            icon={React.cloneElement(item.icon, {
              style: { color: selectedKey === item.key ? "#ffffff" : "black" },
            })}
            style={{
              backgroundColor:
                selectedKey === item.key ? "#7367f0" : "transparent",
              color: selectedKey === item.key ? "#ffffff" : "black",
              fontWeight: selectedKey === item.key ? "bold" : "normal",
            }}
          >
            {item.label}
          </Menu.Item>
        ))}
      </Menu>
    </Sider>
  );
};

export default Sidebar;
