import React from "react";
import { Card, Col, Row, Badge, Typography, Statistic, Tag } from "antd";
import { Pie } from "@ant-design/plots";
import { BarChart, Bar, XAxis, ResponsiveContainer } from "recharts";
import {
  CreditCardOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from "@ant-design/icons";
import {
  useGetAllUsersQuery,
  useGetAllPaymentsQuery,
} from "../../Slices/AdminApi";
import ProfitCard from "./ProfitCard";
import SalesCard from "./SalesCard";
import UsersCard from "./UserCard";

const { Title, Text } = Typography;

const StatCard = () => {
  const { data: usersData } = useGetAllUsersQuery();
  const { data: paymentsData } = useGetAllPaymentsQuery();

  const data = [
    { day: "M", value: 20 },
    { day: "T", value: 40 },
    { day: "W", value: 60 },
    { day: "T", value: 80 },
    { day: "F", value: 100 }, // Highest bar
    { day: "S", value: 70 },
    { day: "S", value: 50 },
  ];

  const totalUsers = usersData?.users?.length || 0;
  const onlineUsers =
    usersData?.users?.filter((user) => user.user_type === "online").length || 0;
  const offlineUsers = totalUsers - onlineUsers;

  const totalProfit =
    paymentsData?.payments?.reduce(
      (acc, payment) => (payment.isPaid ? acc + payment.amount : acc),
      0
    ) || 0;
  const totalSales =
    paymentsData?.payments?.filter((payment) => payment.isPaid).length || 0;

  const pieData = [
    { type: "Online Users", value: onlineUsers },
    { type: "Offline Users", value: offlineUsers },
  ];

  const config = {
    appendPadding: 10,
    data: pieData,
    angleField: "value",
    colorField: "type",
    radius: 1,
    label: {
      type: "spider",
      labelHeight: 28,
      content: "{name}: {percentage}",
    },
    interactions: [{ type: "element-active" }],
    responsive: true,
  };

  return (
    <Row gutter={[16, 16]} justify="center">
      <ProfitCard />

      <SalesCard />

      <UsersCard />

      <Col xs={24} sm={12} md={8} lg={6}>
        <Card
          className="shadow-lg border-0"
          hoverable
          style={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Title level={5} style={{ textAlign: "center" }}>
            User Distribution
          </Title>
          <div style={{ width: "100%", height: "200px" }}>
            <Pie {...config} style={{ width: "100%", height: "100%" }} />
          </div>
        </Card>
      </Col>
    </Row>
  );
};

export default StatCard;
