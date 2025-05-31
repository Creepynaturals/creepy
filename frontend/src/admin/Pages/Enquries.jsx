import { useState } from "react";
import { Table, Modal, Button, Typography, Space } from "antd";
import { EyeOutlined } from "@ant-design/icons";
import { useGetEnquiriesQuery } from "../../../../frontend/src/Slices/AdminApi";

const { Title, Text } = Typography;

const Enquiry = () => {
  const { data: enquiries, isLoading } = useGetEnquiriesQuery();
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const showEnquiryDetails = (enquiry) => {
    setSelectedEnquiry(enquiry);
    setIsModalVisible(true);
  };

  const handleClose = () => {
    setIsModalVisible(false);
    setSelectedEnquiry(null);
  };

  // Function to format date to IST (date only)
  const formatDateToIST = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      align: "center",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      align: "left",
      responsive: ["md"],
    },
    {
      title: "Phone",
      dataIndex: "phoneno",
      key: "phoneno",
      align: "center",
    },
    {
      title: "Subject",
      dataIndex: "subject",
      key: "subject",
      align: "center",
    },
    {
      title: "Message",
      dataIndex: "message",
      key: "message",
      ellipsis: true,
      responsive: ["lg"],
      align: "center",
    },
    {
      title: "Preview",
      key: "action",
      align: "center",
      render: (_, record) => (
        <Button type="link" onClick={() => showEnquiryDetails(record)}>
          <EyeOutlined style={{ fontSize: "18px", color: "#1890ff" }} />
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <Table
        columns={columns}
        dataSource={enquiries}
        loading={isLoading}
        rowKey="_id"
        pagination={{ pageSize: 9 }}
        scroll={{ x: "max-content" }} 
      />

      <Modal
        title={
          <Title level={4} style={{ marginBottom: 0 }}>
            Enquiry Details
          </Title>
        }
        open={isModalVisible}
        onCancel={handleClose}
        footer={[
          <Button key="close" type="primary" style={{backgroundColor: "#006d75"}} onClick={handleClose}>
            Close
          </Button>,
        ]}
        centered
        width={600}
      >
        {selectedEnquiry && (
          <Space direction="vertical" size="middle" style={{ width: "100%" }}>
            <div>
              <Text strong>Name: </Text>
              <Text>{selectedEnquiry.name}</Text>
            </div>

            <div>
              <Text strong>Email: </Text>
              <Text>{selectedEnquiry.email}</Text>
            </div>

            <div>
              <Text strong>Phone: </Text>
              <Text>{selectedEnquiry.phoneno}</Text>
            </div>

            <div>
              <Text strong>Subject: </Text>
              <Text>{selectedEnquiry.subject}</Text>
            </div>

            <div>
              <Text strong>Message: </Text>
              <Text style={{ whiteSpace: "pre-line" }}>
                {selectedEnquiry.message}
              </Text>
            </div>

            <div>
              <Text strong>Raised On: </Text>
              <Text>{formatDateToIST(selectedEnquiry.createdAt)}</Text>
            </div>
          </Space>
        )}
      </Modal>
    </div>
  );
};

export default Enquiry;