import React, { useState } from "react";
import {
  Table,
  Spin,
  Alert,
  Button,
  Space,
  Modal,
  Avatar,
  Row,
  Col,
} from "antd";
import {
  EyeOutlined,
  EditOutlined,
  StopOutlined,
  PlusOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useGetAllUsersQuery,useVerifyOtpMutation } from "../../Slices/AdminApi"; // Adjust import as needed
import UserModal from "../Components/userModal";

const User = () => {
  const { data, isLoading, isError } = useGetAllUsersQuery();
  const users = data?.users || [];

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
  

  const handleView = (id) => {
    console.log("Viewing user:", id);
  };

  const handleEdit = (id) => {
    console.log("Editing user:", id);
  };

  const handleAdd = () =>{
    setIsModalOpen(true)
  }

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const handleBlock = () => {
    if (selectedUser) {
      console.log("Blocking user:", selectedUser._id);
      setIsModalVisible(false);
    }
  };

  const showBlockModal = (user) => {
    setSelectedUser(user);
    setIsModalVisible(true);
  };

  // Define table columns
  const columns = [
    {
      title: "User",
      key: "user",
      render: (_, record) => (
        <Space>
          <Avatar
            src={record.profileImage || null}
            icon={!record.profileImage && <UserOutlined />}
            size={40}
          />
          <span>{record.username}</span>
        </Space>
      ),
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Phone",
      dataIndex: "mobile",
      key: "mobile",
    },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
    },
    {
      title: "User Type",
      dataIndex: "user_type",
      key: "user_type",
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button
            icon={<EyeOutlined />}
            onClick={() => handleView(record._id)}
          />
          <Button
            icon={<EditOutlined />}
            onClick={() => handleEdit(record._id)}
          />
          <Button
            icon={<StopOutlined />}
            danger
            onClick={() => showBlockModal(record)}
          />
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: "16px" }}>
      {/* Responsive Header */}
      <Row justify="space-between" align="middle" gutter={[16, 16]}>
        <Col xs={24} sm="auto">
          <h1 style={{ margin: 0 }}>Users</h1>
        </Col>
        <Col xs={24} sm="auto">
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              width: "100%",
            }}
          >
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              Add User
            </Button>
          </div>
        </Col>
      </Row>

      <div style={{ marginTop: 16 }}>
        {isLoading ? (
          <Spin tip="Loading users..." />
        ) : isError ? (
          <Alert message="Error loading users" type="error" />
        ) : (
          <Table
            dataSource={users}
            columns={columns}
            rowKey="_id"
            pagination={{ pageSize: 10 }}
            scroll={{ x: true }} // Enables horizontal scrolling on small screens
          />
        )}
      </div>

      {/* Confirmation Modal */}
      <Modal
        title="Confirm Block User"
        open={isModalVisible}
        onOk={handleBlock}
        onCancel={() => setIsModalVisible(false)}
        okText="Yes, Block"
        cancelText="Cancel"
        okType="danger"
        width={400} // Adjust modal width for mobile
      >
        <p>
          Are you sure you want to block{" "}
          <strong>{selectedUser?.username}</strong>?
        </p>
      </Modal>
      {isModalOpen && <UserModal isModalOpen={isModalOpen} handleCancel={handleCancel} setIsModalOpen={setIsModalOpen} />}
    </div>
  );
};

export default User;
