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
      align: "center",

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
      title: "Action",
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
      <Title level={3}>Enquiries</Title>
      <Table
        columns={columns}
        dataSource={enquiries}
        loading={isLoading}
        rowKey="_id"
        pagination={{ pageSize: 5 }}
        scroll={{ x: "max-content" }} // Make table responsive
      />

      {/* Styled Enquiry Details Modal */}
      <Modal
        title={
          <Title level={4} style={{ marginBottom: 0 }}>
            Enquiry Details
          </Title>
        }
        open={isModalVisible}
        onCancel={handleClose}
        footer={[
          <Button key="close" onClick={handleClose}>
            Close
          </Button>,
        ]}
        centered
      >
        {selectedEnquiry && (
          <Space direction="vertical" size="middle" style={{ width: "100%" }}>
            <Text strong>Name:</Text>
            <Text>{selectedEnquiry.name}</Text>

            <Text strong>Email:</Text>
            <Text>{selectedEnquiry.email}</Text>

            <Text strong>Phone:</Text>
            <Text>{selectedEnquiry.phoneno}</Text>

            <Text strong>Subject:</Text>
            <Text>{selectedEnquiry.subject}</Text>

            <Text strong>Message:</Text>
            <Text style={{ whiteSpace: "pre-line" }}>
              {selectedEnquiry.message}
            </Text>
          </Space>
        )}
      </Modal>
    </div>
  );
};

export default Enquiry;
