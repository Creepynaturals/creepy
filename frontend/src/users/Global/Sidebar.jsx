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
  SafetyCertificateOutlined,
  CreditCardOutlined,
} from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useLogoutUserMutation, useGetCompanyDetailsUserQuery } from "../../../../frontend/src/Slices/UserApi";
import { Userlogout } from "../../../../frontend/src/Slices/UserSlice";
import { useSelector } from "react-redux";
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
  const userInfo = useSelector((state) => state.userAuth.userInfo);
  const isOnlineUser = userInfo?.user_type === "online";
  const { data: companyDetails, isLoading } = useGetCompanyDetailsUserQuery();

  const dispatch = useDispatch();
  const [logoutUser] = useLogoutUserMutation();

  const handleLogout = async () => {
    try {
      await logoutUser().unwrap();
      dispatch(Userlogout());
      message.success("Logged out successfully"); // Show success message
      navigate("/login"); // Redirect to login page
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
    { key: "/dashboard", icon: <DashboardOutlined />, label: "Dashboard" },
    { key: "/course", icon: <BookOutlined />, label: "My Courses" },
    {
      key: "/payments",
      icon: <CreditCardOutlined />,
      label: "Payment",
    },
    ...(isOnlineUser
      ? [
          {
            key: "/certificate",
            icon: <SafetyCertificateOutlined />,
            label: "Certificates",
          },
        ]
      : []),
    {
      key: "/settings",
      icon: <SettingOutlined />,
      label: "Settings",
    },
  ];

  const SidebarContent = (
    <div
      style={{
        height: "100%",
        minHeight: "100vh",
        background: "#006d75",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{
          margin: "16px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
        }}
      >
        {!isLoading && companyDetails && (
          <img 
            src={companyDetails.logo_url} 
            alt={`${companyDetails.company_name} Logo`}
            style={{
              width: collapsed ? "40px" : "80px",
              marginBottom: "10px",
              transition: "width 0.3s",
              borderRadius: "5px",
            }}
          />
        )}
        {!collapsed && (
          <div style={{ textAlign: "center" }}>
            {userInfo?.username ? `Welcome, ${userInfo.username}!` : "Welcome!"}
          </div>
        )}
      </div>

      <Menu
        mode="inline"
        selectedKeys={[selectedKey]}
        onClick={handleMenuClick}
        style={{ background: "#006d75", borderRight: "none" }}
      >
        {menuItems.map((item) => (
          <Menu.Item
            key={item.key}
            icon={item.icon}
            style={{
              color: selectedKey === item.key ? "#1F8887" : "white",
              backgroundColor:
                selectedKey === item.key
                  ? "#F8FFFE"
                  : hoveredKey === item.key
                  ? "#00474f"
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