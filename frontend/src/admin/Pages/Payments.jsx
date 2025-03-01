import { useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  message,
  Row,
  Col,
  Space,
  Typography,
  Empty,
} from "antd";
import { DownloadOutlined, PlusOutlined } from "@ant-design/icons";
import * as XLSX from "xlsx";

const { Title } = Typography;
const { Option } = Select;

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [filterStatus, setFilterStatus] = useState("all");

  const handleAddPayment = (values) => {
    const newPayment = {
      id: payments.length + 1,
      ...values,
      date: values.date.format("YYYY-MM-DD"),
    };
    setPayments([...payments, newPayment]);
    message.success("Payment added successfully");
    setModalVisible(false);
    form.resetFields();
  };

  const handleDownload = () => {
    const filteredData =
      filterStatus === "all"
        ? payments
        : payments.filter((p) => p.status === filterStatus);
    const worksheet = XLSX.utils.json_to_sheet(filteredData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Payments");
    XLSX.writeFile(workbook, "payments.xlsx");
  };

  const columns = [
    { title: "Course", dataIndex: "course", key: "course" },
    { title: "Date", dataIndex: "date", key: "date" },
    { title: "Payment Type", dataIndex: "paymentType", key: "paymentType" },
    { title: "Phone Number", dataIndex: "phoneNumber", key: "phoneNumber" },
    { title: "Price", dataIndex: "price", key: "price" },
    { title: "Status", dataIndex: "status", key: "status" },
  ];

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "20px" }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={3}>Payments</Title>
        </Col>
        <Col>
          <Select
            value={filterStatus}
            onChange={setFilterStatus}
            style={{ width: 150, marginRight: 10 }}
          >
            <Option value="all">All</Option>
            <Option value="failed">Failed</Option>
            <Option value="pending">Pending</Option>
            <Option value="completed">Completed</Option>
          </Select>
          <Button
            icon={<DownloadOutlined />}
            onClick={handleDownload}
            style={{ marginRight: 10 }}
          >
            Download
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setModalVisible(true)}
          >
            Add Payment
          </Button>
        </Col>
      </Row>
      {payments.length > 0 ? (
        <Table
          columns={columns}
          dataSource={payments}
          rowKey="id"
          scroll={{ x: "max-content" }}
        />
      ) : (
        <Empty description="No payments available" />
      )}
      <Modal
        title={<Title level={4}>Add Payment</Title>}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleAddPayment}>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="course"
                label="Course"
                rules={[{ required: true }]}
              >
                <Select>
                  <Option value="Frontend Web Development">
                    Frontend Web Development
                  </Option>
                  <Option value="Backend Development">
                    Backend Development
                  </Option>
                </Select>
              </Form.Item>
              <Form.Item name="date" label="Date" rules={[{ required: true }]}>
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="paymentType"
                label="Payment Type"
                rules={[{ required: true }]}
              >
                <Input placeholder="Payment Type" />
              </Form.Item>
              <Form.Item
                name="phoneNumber"
                label="Phone Number"
                rules={[{ required: true }]}
              >
                <Input placeholder="Phone Number" />
              </Form.Item>
              <Form.Item
                name="price"
                label="Price"
                rules={[{ required: true }]}
              >
                <Input type="number" prefix="₹" placeholder="Price" />
              </Form.Item>
              {/* <Form.Item
                name="status"
                label="Status"
                rules={[{ required: true }]}
              >
                <Select>
                  <Option value="failed">Failed</Option>
                  <Option value="pending">Pending</Option>
                  <Option value="completed">Completed</Option>
                </Select>
              </Form.Item> */}
            </Col>
          </Row>
          <Row justify="end">
            <Space size="middle">
              <Button key="cancel" onClick={() => setModalVisible(false)}>
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                style={{ background: "#ff4d4f", borderColor: "#ff4d4f" }}
              >
                Submit
              </Button>
            </Space>
          </Row>
        </Form>
      </Modal>
    </div>
  );
};

export default Payments;
