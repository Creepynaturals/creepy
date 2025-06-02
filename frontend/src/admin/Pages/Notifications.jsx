import { useState } from "react";
import {
  Table,
  Button,
  Modal,
  Empty,
  Spin,
  Typography,
  Divider,
  Badge,
} from "antd";
import { useGetAdminNotificationsQuery } from "../../../../frontend/src/Slices/AdminApi";
import moment from "moment";

const AdminNotifications = () => {
  const { data, isLoading } = useGetAdminNotificationsQuery();
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { Title, Text } = Typography;
  const handleView = (notification) => {
    setSelectedNotification(notification);
    setIsModalOpen(true);
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setSelectedNotification(null);
  };

  const columns = [
    {
      title: "S.No",
      key: "serialNumber",
      align: "center",
      width: 80,
      render: (text, record, index) => index + 1,
    },
    {
      title: "Message",
      dataIndex: "message",
      key: "message",
      align: "center",
      ellipsis: true,
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      key: "createdAt",
      align: "center",
      render: (date) => moment(date).format("DD MMM YYYY, h:mm A"),
    },
    {
      title: "Action",
      key: "action",
      align: "center",
      render: (_, record) => (
        <Button
          type="primary"
          onClick={() => handleView(record)}
          style={{
            backgroundColor: "#006d75",
            borderColor: "#006d75",
          }}
        >
          View
        </Button>
      ),
    },
  ];

  const hasNotifications = data?.notifications?.length > 0;

  return (
    <div>
      <h2>Admin Notifications</h2>

      {isLoading ? (
        <div style={{ textAlign: "center", padding: "50px" }}>
          <Spin size="large" />
        </div>
      ) : hasNotifications ? (
        <Table
          columns={columns}
          dataSource={data.notifications}
          rowKey="_id"
          pagination={{ pageSize: 8 }}
          scroll={{ x: true }}
          style={{ marginTop: "30px" }}
        />
      ) : (
        <Empty description="No Notifications" />
      )}

      <Modal
        title={
          <Title level={4} style={{ margin: 0 }}>
            Notification Details
          </Title>
        }
        open={isModalOpen}
        onCancel={handleClose}
        footer={[
          <Button key="close" style={{backgroundColor: "#006d75"}} type="primary" onClick={handleClose}>
            Close
          </Button>,
        ]}
        centered
        bodyStyle={{
          padding: "20px",
          background: "#f9f9f9",
          borderRadius: "8px",
        }}
      >
        {selectedNotification && (
          <div style={{ padding: "10px", borderRadius: "8px" }}>
            <Title level={5} style={{ color: "#333" }}>
              Message:
            </Title>
            <Text>{selectedNotification.message}</Text>

            <Divider />

            <Title level={5} style={{ color: "#333" }}>
              Type:
            </Title>
            <Text>{selectedNotification.type}</Text>

            <Divider />

            <Title level={5} style={{ color: "#333" }}>
              Date:
            </Title>
            <Text>
              {moment(selectedNotification.createdAt).format(
                "DD MMM YYYY, h:mm A"
              )}
            </Text>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminNotifications;
