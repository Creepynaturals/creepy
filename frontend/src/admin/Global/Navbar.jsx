import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Layout, Avatar, Dropdown, Menu, Button, Badge } from "antd";
import {
  UserOutlined,
  UsergroupAddOutlined,
  CreditCardOutlined,
  LogoutOutlined,
  BellOutlined,
  DoubleLeftOutlined,
  HomeOutlined,
  YoutubeOutlined,
  BookOutlined,
  GiftOutlined,
  QuestionOutlined,
  AppstoreOutlined,
} from "@ant-design/icons";
import styled from "styled-components";
import { useLogoutadminMutation } from "../../Slices/AdminApi";
import { adminlogout } from "../../Slices/AdminSlice";
import socket from "../../utils/socket";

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

  const [notifications, setNotifications] = useState([]);

  const admin = useSelector((state) => state.adminAuth?.adminInfo);

  useEffect(() => {
    socket.emit("admin_connected");

    socket.on("new_course_purchase", (notification) => {
      console.log('new course', notification)
      setNotifications((prev) => [notification, ...prev]);
    });

    socket.on("new_user_registered", (notification) => {
      console.log("New user registered:", notification);
      setNotifications((prev) => [notification, ...prev]);
    });

    socket.on("new_review", (notification) => {
      console.log("New review", notification);
      setNotifications((prev) => [notification, ...prev]);
    });

    return () => {
      socket.off("new_course_purchase");
      socket.off("new_user_registered");
      socket.off("new_review");
    };
  }, [socket]);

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

  return (
    <AppBar blur>
      <Toolbar>
        {/* Sidebar Toggle Button */}
        <Button
          type="text"
          icon={<DoubleLeftOutlined style={{ fontSize: "18px" }} />}
          onClick={toggleSidebar}
        />
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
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

          <Dropdown
            overlay={
              <Menu>
                <Menu.Item
                  key="home"
                  icon={<HomeOutlined />}
                  onClick={() => navigate("/admin")}
                >
                  Home
                </Menu.Item>
                <Menu.Item
                  key="settings"
                  icon={<UserOutlined />}
                  onClick={() => navigate("/admin/settings")}
                >
                  Profile
                </Menu.Item>
                <Menu.Item
                  key="users"
                  icon={<UsergroupAddOutlined />}
                  onClick={() => navigate("/admin/user")}
                >
                  User
                </Menu.Item>
                <Menu.Item
                  key="courses"
                  icon={<BookOutlined />}
                  onClick={() => navigate("/admin/course")}
                >
                  Course
                </Menu.Item>
                <Menu.Item
                  key="categories"
                  icon={<AppstoreOutlined />}
                  onClick={() => navigate("/admin/category")}
                >
                  Category
                </Menu.Item>
                <Menu.Item
                  key="coupons"
                  icon={<GiftOutlined />}
                  onClick={() => navigate("/admin/coupon")}
                >
                  Coupon
                </Menu.Item>
                <Menu.Item
                  key="payments"
                  icon={<CreditCardOutlined />}
                  onClick={() => navigate("/admin/payments")}
                >
                  Payment
                </Menu.Item>
                <Menu.Item
                  key="website"
                  icon={<YoutubeOutlined />}
                  onClick={() => navigate("/admin/website")}
                >
                  Website Content
                </Menu.Item>
                <Menu.Item
                  key="notifications"
                  icon={<BellOutlined />}
                  onClick={() => navigate("/admin/notifications")}
                >
                  Notifications
                </Menu.Item>
                <Menu.Item
                  key="enquries"
                  icon={<QuestionOutlined />}
                  onClick={() => navigate("/admin/enquiry")}
                >
                  Enquries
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
            <Avatar
              style={{
                backgroundColor: "#87d068",
                cursor: "pointer",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
              }}
              icon={<UserOutlined />}
              src={admin?.profileImage || undefined}
            />
          </Dropdown>
        </div>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
