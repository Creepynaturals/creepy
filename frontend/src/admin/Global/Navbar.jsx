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
  MenuOutlined,
  DoubleLeftOutlined,
  DoubleRightOutlined,
  HomeOutlined,
  YoutubeOutlined,
  BookOutlined,
  GiftOutlined,
  QuestionOutlined,
  AppstoreOutlined,
} from "@ant-design/icons";
import styled from "styled-components";
import { useLogoutadminMutation, useGetAdminNotificationsQuery } from "../../../../frontend/src/Slices/AdminApi";
import { adminlogout } from "../../../../frontend/src/Slices/AdminSlice";
import socket from "../../../../frontend/src/utils/socket";
import AdminNotificationsBox from "../../../../frontend/src/admin/Components/AdminNotificationsBox";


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

const Navbar = ({ collapsed, isSidebarCollapsed, setCollapsed, setDrawerVisible }) => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const getToggleIcon = () => {
    if (isMobile) {
      return <MenuOutlined style={{ fontSize: "18px", color: "white" }} />;
    }

    return collapsed ? (
      <DoubleRightOutlined style={{ fontSize: "18px", color: "white" }} />
    ) : (
      <DoubleLeftOutlined style={{ fontSize: "18px", color: "white" }} />
    );
  };

  const toggleSidebar = () => {
    if (isMobile) {
      setDrawerVisible(true); // This causes the Drawer to open
    } else {
      setCollapsed(!collapsed); // This collapses/expands the sidebar
    }
  };

  const { data: savedNotifications = {}, refetch } = useGetAdminNotificationsQuery();
  const [notifications, setNotifications] = useState([]);

  const admin = useSelector((state) => state.adminAuth?.adminInfo);

  useEffect(() => {
    if (savedNotifications?.notifications) {
      setNotifications(savedNotifications.notifications);
    }
  }, [savedNotifications]);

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

    socket.on("enquiry", (notification) => {
      console.log("enquiry", notification);
      setNotifications((prev) => [notification, ...prev]);
    });

    return () => {
      socket.off("new_course_purchase");
      socket.off("new_user_registered");
      socket.off("new_review");
      socket.off("enquiry")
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
    <AppBar style={{ background: "#f0f0f0" }} blur>
      <Toolbar style={{ background: "#006d75" }}>
        <Button
          type="text"
          icon={
            getToggleIcon()
          }
          onClick={toggleSidebar}
        />
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <AdminNotificationsBox notifications={notifications} />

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
                  style={{ color: "#f5222d" }}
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
