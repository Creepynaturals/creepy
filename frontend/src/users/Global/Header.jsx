import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Menu, Button, Drawer, Dropdown, Avatar, Divider } from "antd";
import {
  ShoppingCartOutlined,
  UserOutlined,
  MenuOutlined,
  DashboardOutlined,
  LogoutOutlined,
} from "@ant-design/icons";
import { useMediaQuery } from "react-responsive";
import { useGetCompanyDetailsUserQuery } from "../../../../frontend/src/Slices/UserApi";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const isMobile = useMediaQuery({ maxWidth: 992 });
  const [user, setUser] = useState(null);
  const { data: companyDetails, isLoading } = useGetCompanyDetailsUserQuery();

  useEffect(() => {
    const storedUser = localStorage.getItem("userInfo");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const profileMenu = (
    <Menu>
      <Menu.Item key="user" style={{ fontWeight: "bold" }}>
        Hi, {user?.username}
      </Menu.Item>
      <Divider style={{ margin: "5px 0" }} />
      <Menu.Item
        key="dashboard"
        icon={<DashboardOutlined />}
        onClick={() => navigate("/dashboard")}
      >
        Dashboard
      </Menu.Item>
    </Menu>
  );

  const menuItems = [
    { key: "/", label: "Home" },
    { key: "/about", label: "About Us" },
    { key: "/courses", label: "Courses" },
    { key: "/syllabus", label: "Syllabus" },
    { key: "/gallery", label: "Gallery" },
    { key: "/blog", label: "Blog" },
    { key: "/contact", label: "Contact Us" },
  ];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: isMobile ? "20px 2.5rem" : "20px 6.5rem",
        background: "#ffffff",
        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.1)",
        position: "sticky",
        top: 0,
        zIndex: 1000,
      }}
    >
      <div
        onClick={() => navigate("/")}
        style={{ cursor: "pointer", display: "flex", alignItems: "center" }}
      >
        <img
          src={!isLoading && companyDetails ? companyDetails.logo_url : "/Creepy-logo.png"}
          alt={!isLoading && companyDetails ? `${companyDetails.company_name} Logo` : "Brand Logo"}
          style={{
            height: isMobile ? "40px" : "50px",
            transition: "height 0.3s ease",
            transform: "scale(1.3)",
          }}
        />
      </div>

      {!isMobile && (
        <Menu
          mode="horizontal"
          selectedKeys={[location.pathname]}
          onClick={({ key }) => navigate(key)}
          style={{
            flexGrow: 1,
            justifyContent: "center",
            borderBottom: "none",
            background: "transparent",
          }}
        >
          {menuItems.map((item) => (
            <Menu.Item
              key={item.key}
              style={{
                color: location.pathname === item.key ? "#FFB800" : "black",
                fontWeight: location.pathname === item.key ? "bold" : "normal",
                fontSize: "18px",
              }}
            >
              {item.label}
            </Menu.Item>
          ))}
        </Menu>
      )}

      {isMobile ? (
        <Button
          type="text"
          icon={<MenuOutlined style={{ color: "black", fontSize: "1.5rem" }} />}
          onClick={() => setMenuOpen(true)}
        />
      ) : (
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          {user ? (
            <Dropdown overlay={profileMenu} trigger={["click"]}>
              <Avatar
                style={{ cursor: "pointer", backgroundColor: "#FFB800" }}
                icon={<UserOutlined />}
                src={user.profileImage}
              />
            </Dropdown>
          ) : (
            <Button
              type="primary"
              onClick={() => navigate("/login")}
              icon={<UserOutlined />}
              style={{
                background: "#FFB800",
                borderColor: "#FFB800",
                color: "black",
                padding: "20px",
              }}
            >
              Sign In
            </Button>
          )}
        </div>
      )}

      <Drawer
        title="Menu"
        placement="right"
        onClose={() => setMenuOpen(false)}
        open={menuOpen}
      >
        <Menu
          mode="vertical"
          selectedKeys={[location.pathname]}
          onClick={({ key }) => {
            navigate(key);
            setMenuOpen(false);
          }}
        >
          {menuItems.map((item) => (
            <Menu.Item key={item.key}>{item.label}</Menu.Item>
          ))}
        </Menu>

        <div
          style={{
            marginTop: "1rem",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
          }}
        >
          {user ? (
            <>
              <div
                style={{
                  textAlign: "center",
                  fontWeight: "bold",
                  marginBottom: "10px",
                }}
              >
                Hi, {user.username}
              </div>
              <Button
                type="primary"
                block
                icon={<DashboardOutlined />}
                onClick={() => {
                  navigate("/dashboard");
                  setMenuOpen(false);
                }}
              >
                Dashboard
              </Button>
            </>
          ) : (
            <Button
              type="primary"
              block
              icon={<UserOutlined />}
              onClick={() => {
                navigate("/login");
                setMenuOpen(false);
              }}
              style={{
                background: "#FFB800",
                borderColor: "#FFB800",
                color: "black",
              }}
            >
              Sign In
            </Button>
          )}
        </div>
      </Drawer>
    </div>
  );
};

export default Header;
