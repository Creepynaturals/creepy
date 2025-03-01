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

const Coupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  const handleAddCoupon = (values) => {
    const newCoupon = {
      id: coupons.length + 1,
      ...values,
      expireDate: values.expireDate.format("YYYY-MM-DD"),
    };
    setCoupons([...coupons, newCoupon]);
    message.success("Coupon added successfully");
    setModalVisible(false);
    form.resetFields();
  };

  const columns = [
    { title: "Discount Type", dataIndex: "discountType", key: "discountType" },
    { title: "Discount", dataIndex: "discount", key: "discount" },
    { title: "Expire Date", dataIndex: "expireDate", key: "expireDate" },
    { title: "Max Usable", dataIndex: "maxUsable", key: "maxUsable" },
    { title: "Minimum Order", dataIndex: "minOrder", key: "minOrder" },
  ];

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "20px" }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={3}>Coupons</Title>
        </Col>
        <Col>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setModalVisible(true)}
          >
            Add Coupon
          </Button>
        </Col>
      </Row>
      {coupons.length > 0 ? (
        <Table
          columns={columns}
          dataSource={coupons}
          rowKey="id"
          scroll={{ x: "max-content" }}
        />
      ) : (
        <Empty description="No coupons available" />
      )}
      <Modal
        title={<Title level={4}>Create Coupons</Title>}
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleAddCoupon}>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="discountType"
                label="Discount Type *"
                rules={[{ required: true }]}
              >
                <Select>
                  <Option value="percent">Percent</Option>
                  <Option value="fixed">Fixed</Option>
                </Select>
              </Form.Item>
              <Form.Item
                name="expireDate"
                label="Expire Date"
                rules={[{ required: true }]}
              >
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="discount"
                label="Discount Percentage *"
                rules={[{ required: true }]}
              >
                <Input type="number" addonAfter="%" />
              </Form.Item>
              <Form.Item name="maxUsable" label="Max Usable Times">
                <Input type="number" defaultValue={1} />
              </Form.Item>
              <Form.Item name="minOrder" label="Minimum Order">
                <Input type="number" />
              </Form.Item>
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

export default Coupons;
