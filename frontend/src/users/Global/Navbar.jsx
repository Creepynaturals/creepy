import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Layout, Avatar, Dropdown, Menu, Button, Badge } from "antd";
import {
  UserOutlined,
  SettingOutlined,
  CreditCardOutlined,
  DoubleLeftOutlined,
  DoubleRightOutlined,
  LogoutOutlined,
  BellOutlined,
  ShoppingCartOutlined,
  BookOutlined,
  HomeOutlined,
  MenuOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";
import styled from "styled-components";
import NotificationBox from "../../../../frontend/src/users/Components/NotificationBox";
import {
  useLogoutUserMutation,
  useGetCartQuery,
  useGetUserNotificationsQuery
} from "../../../../frontend/src/Slices/UserApi";
import { Userlogout } from "../../../../frontend/src/Slices/UserSlice";
import socket from "../../../../frontend/src/utils/socket";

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

  const { data: savedNotifications = {}, refetch: refetchNotifications, } = useGetUserNotificationsQuery();
  const [notifications, setNotifications] = useState([]);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [logoutUser] = useLogoutUserMutation();
  const {
    data: cartData,

    refetch,
  } = useGetCartQuery();

  useEffect(() => {
    refetch();
  }, []);

  useEffect(() => {
    if (savedNotifications?.notifications) {
      setNotifications(savedNotifications.notifications);
    }
  }, [savedNotifications]);

  useEffect(() => {
    socket.emit("user_connected");

    socket.on("new_course_added", (notification) => {
      console.log("new course", notification);
      setNotifications((prev) => [notification, ...prev]);
    });

    return () => {
      socket.off("new_course_added");
    };
  }, [socket]);

  const user = useSelector((state) => state.userAuth?.userInfo);
  const isOfflineUser = user?.user_type === "offline";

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
    <AppBar style={{ background: "#f0f0f0" }} blur>
      <Toolbar style={{ background: "#006d75" }}>
        <Button type="text" icon={getToggleIcon()} onClick={toggleSidebar} />

        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          {user && !isOfflineUser && (
            <Button
              type="text"
              shape="circle"
              icon={
                <Badge
                  count={cartData?.cart?.courses?.length || 0}
                  offset={[5, 0]}
                >
                  <ShoppingCartOutlined
                    style={{ fontSize: "18px", color: "white" }}
                  />
                </Badge>
              }
              onClick={() => navigate("/cart")}
            />
          )}

          <NotificationBox notifications={notifications} />

          <Dropdown
            overlay={
              <Menu>
                <Menu.Item
                  key="home"
                  icon={<HomeOutlined />}
                  onClick={() => navigate("/dashboard")}
                >
                  Home
                </Menu.Item>
                <Menu.Item
                  key="profile"
                  icon={<UserOutlined />}
                  onClick={() => navigate("/settings")}
                >
                  Profile
                </Menu.Item>
                <Menu.Item
                  key="course"
                  icon={<BookOutlined />}
                  onClick={() => navigate("/course")}
                >
                  My Learning
                </Menu.Item>
                <Menu.Item
                  key="payments"
                  icon={<CreditCardOutlined />}
                  onClick={() => navigate("/payments")}
                >
                  Payment History
                </Menu.Item>
                <Menu.Item
                  key="notifications"
                  icon={<BellOutlined />}
                  onClick={() => navigate("/notifications")}
                >
                  Notifications
                </Menu.Item>
                {user && !isOfflineUser && (
                  <Menu.Item
                    key="Certificates"
                    icon={<SafetyCertificateOutlined />}
                    onClick={() => navigate("/certificate")}
                  >
                    Certificates
                  </Menu.Item>
                )}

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
              src={user?.profileImage || undefined} 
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
