import React from "react";
import { Typography, Card, Row, Col, Statistic } from "antd";
import {
  UserOutlined,
  ShoppingCartOutlined,
  DollarOutlined,
  LineChartOutlined,
} from "@ant-design/icons";

const { Title } = Typography;

const AdminHome = () => {
  return (
    <div>

      <Title level={2}>Dashboard</Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Users"
              value={1245}
              prefix={<UserOutlined />}
              valueStyle={{ color: "#3f8600" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Orders"
              value={356}
              prefix={<ShoppingCartOutlined />}
              valueStyle={{ color: "#1890ff" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Revenue"
              value={9564}
              prefix={<DollarOutlined />}
              valueStyle={{ color: "#722ed1" }}
              precision={2}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Growth"
              value={12.3}
              prefix={<LineChartOutlined />}
              suffix="%"
              valueStyle={{ color: "#cf1322" }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card title="Welcome">
            <p>
              Welcome to your application dashboard! Here you can manage all
              aspects of your system.
            </p>
            <p>
              Use the sidebar navigation to access different sections of the
              application.
            </p>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminHome;
