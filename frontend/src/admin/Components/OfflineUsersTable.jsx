import { Table, Avatar, Tag, Typography, Spin, Alert } from "antd";
import { useGetAllUsersQuery } from "../../../../frontend/src/Slices/AdminApi";
import { useEffect, useState } from "react";

const { Title } = Typography;

const OfflineUsersTable = () => {
  const { data, isLoading, error } = useGetAllUsersQuery();
  const [screenWidth, setScreenWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const OfflineUsers = Array.isArray(data?.users)
    ? data.users.filter((user) => user.user_type === "offline")
    : [];

  const getInitials = (name) => {
    return name
      ? name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
      : ":)";
  };

  const columns = [
    {
      title: "Profile",
      dataIndex: "profileImage",
      key: "profileImage",
      width: 80,
      render: (_, record) =>
        record.profileImage ? (
          <Avatar src={record.profileImage} />
        ) : (
          <Avatar>{getInitials(record.username)}</Avatar>
        ),
    },
    {
      title: "Name",
      dataIndex: "username",
      key: "username",
      width: 150,
      render: (name) => name || "N/A",
      ellipsis: true,
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      width: 200,
      render: (email) => email || "N/A",
      ellipsis: true,
    },
    {
      title: "Mobile",
      dataIndex: "mobile",
      key: "mobile",
      width: 150,
      render: (mobile) => mobile || "N/A",
    },
    {
      title: "Last Login",
      dataIndex: "activeDevice",
      key: "lastLogin",
      width: 200,
      render: (activeDevice) =>
        activeDevice?.lastLogin
          ? new Date(activeDevice.lastLogin).toLocaleString()
          : "N/A",
      ellipsis: true,
    },
    {
      title: "Registration Type",
      key: "status",
      width: 100,
      render: () => <Tag color="red">offline</Tag>,
    },
  ];

  if (isLoading) {
    return (
      <Spin
        tip="Loading online users..."
        style={{ display: "block", textAlign: "center", marginTop: 20 }}
      />
    );
  }

  if (error) {
    return <Alert message="Failed to load users" type="error" showIcon />;
  }

  return (
    <Table
      title={() => <Title level={4}>Offline Users</Title>}
      columns={columns}
      dataSource={OfflineUsers}
      rowKey="_id"
      pagination={{ pageSize: screenWidth < 768 ? 5 : 7 }}
      bordered
      scroll={{ x: "max-content" }} // Enables horizontal scrolling on small screens
    />
  );
};

export default OfflineUsersTable;
