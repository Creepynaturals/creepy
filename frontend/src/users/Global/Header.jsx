import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, Button, Badge, Drawer } from "antd";
import {
  ShoppingCartOutlined,
  UserOutlined,
  MenuOutlined,
} from "@ant-design/icons";
import { useMediaQuery } from "react-responsive";

const Header = () => {
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);

  // Responsive Breakpoints
  const isMobile = useMediaQuery({ maxWidth: 992 });

  const menuItems = [
    { key: "/", label: "Home" },
    { key: "/about", label: "About Us" },
    { key: "/courses", label: "Courses" },
    { key: "/gallery", label: "Gallery" },
    { key: "/contact", label: "Contact Us" },
  ];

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
            height: isMobile ? "40px" : "50px", // Adjust logo size for mobile
            transition: "height 0.3s ease",
          }}
        />
      </div>

      {/* Center: Navigation Menu for Large Screens */}
      {!isMobile && (
        <Menu
          mode="horizontal"
          defaultSelectedKeys={["/"]}
          onClick={({ key }) => navigate(key)}
          style={{
            flexGrow: 1,
            justifyContent: "center",
            borderBottom: "none",
            background: "transparent",
          }}
          items={menuItems.map((item) => ({
            ...item,
            label: <span style={{ color: "white" }}>{item.label}</span>, // White text
          }))}
        />
      )}

      {/* Right: Only Show Menu Icon on Small Screens */}
      {isMobile ? (
        <Button
          type="text"
          icon={<MenuOutlined style={{ color: "white", fontSize: "1.5rem" }} />}
          onClick={() => setMenuOpen(true)}
        />
      ) : (
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          {/* Cart Icon */}

          <ShoppingCartOutlined
            style={{ fontSize: "1.5rem", cursor: "pointer", color: "white" }}
            onClick={() => navigate("/cart")}
          />

          {/* Sign Up Button */}
          <Button
            type="primary"
            onClick={() => navigate("/register")}
            icon={<UserOutlined />}
            style={{
              background: "#ffcc00",
              borderColor: "#ffcc00",
              color: "#0c0847",
            }}
          >
            Sign Up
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
          onClick={({ key }) => {
            navigate(key);
            setMenuOpen(false);
          }}
          items={menuItems}
        />

        {/* Cart & Sign Up Inside the Drawer for Mobile */}
        <div
          style={{
            marginTop: "1rem",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
          }}
        >
          <Button
            type="default"
            block
            icon={<ShoppingCartOutlined />}
            style={{
              background: "#ffcc00",
              borderColor: "#ffcc00",
              color: "#0c0847",
            }}
            onClick={() => {
              navigate("/cart");
              setMenuOpen(false);
            }}
          >
            View Cart
          </Button>

          <Button
            type="primary"
            block
            icon={<UserOutlined />}
            onClick={() => {
              navigate("/register");
              setMenuOpen(false);
            }}
            style={{
              background: "#ffcc00",
              borderColor: "#ffcc00",
              color: "#0c0847",
            }}
          >
            Sign Up
          </Button>
        </div>
      </Drawer>
    </div>
  );
};

export default Header;
