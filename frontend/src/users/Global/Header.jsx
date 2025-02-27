import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Menu, Button, Drawer } from "antd";
import {
  ShoppingCartOutlined,
  UserOutlined,
  MenuOutlined,
} from "@ant-design/icons";
import { useMediaQuery } from "react-responsive";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const isMobile = useMediaQuery({ maxWidth: 992 });

  const menuItems = [
    { key: "/", label: "Home" },
    { key: "/about", label: "About Us" },
    { key: "/courses", label: "Courses" },
    { key: "/gallery", label: "Gallery" },
    { key: "/contact", label: "Contact Us" },
  ];

  // Ensure scrolling to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0.8rem 2rem",
        background: "#0c0847",
        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.1)",
        position: "sticky",
        top: 0,
        zIndex: 1000,
      }}
    >
      {/* Left: Brand Logo */}
      <div
        onClick={() => navigate("/")}
        style={{ cursor: "pointer", display: "flex", alignItems: "center" }}
      >
        <img
          src="https://creepysnaturalcare.com/wp-content/uploads/2019/12/creppy-logo-1.png"
          alt="Brand Logo"
          style={{
            height: isMobile ? "40px" : "50px",
            transition: "height 0.3s ease",
          }}
        />
      </div>

      {/* Center: Navigation Menu for Large Screens */}
      {!isMobile && (
        <Menu
          mode="horizontal"
          selectedKeys={[location.pathname]} // Dynamically set active tab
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
                color: "white",
                fontWeight: location.pathname === item.key ? "bold" : "normal",
              }}
            >
              {item.label}
            </Menu.Item>
          ))}
        </Menu>
      )}

      {/* Right: Icons and Buttons */}
      {isMobile ? (
        <Button
          type="text"
          icon={<MenuOutlined style={{ color: "white", fontSize: "1.5rem" }} />}
          onClick={() => setMenuOpen(true)}
        />
      ) : (
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <Button
            type="primary"
            onClick={() => navigate("/login")}
            icon={<UserOutlined />}
            style={{
              background: "#ffcc00",
              borderColor: "#ffcc00",
              color: "#0c0847",
            }}
          >
            Sign In
          </Button>
        </div>
      )}

      {/* Mobile Menu Drawer */}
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

        {/* Cart & Sign Up Inside Drawer */}
        <div
          style={{
            marginTop: "1rem",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
          }}
        >
          <Button
            type="primary"
            block
            icon={<UserOutlined />}
            onClick={() => {
              navigate("/login");
              setMenuOpen(false);
            }}
            style={{
              background: "#ffcc00",
              borderColor: "#ffcc00",
              color: "#0c0847",
            }}
          >
            Sign In
          </Button>
        </div>
      </Drawer>
    </div>
  );
};

export default Header;
