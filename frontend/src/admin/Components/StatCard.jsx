import React from "react";
import { Card, Col, Row, Badge, Typography, Tag } from "antd";
import { Pie } from "@ant-design/plots";

import {
  useGetAllUsersQuery,
} from "../../Slices/AdminApi";
import ProfitCard from "./ProfitCard";
import SalesCard from "./SalesCard";
import UsersCard from "./UserCard";

const { Title, Text } = Typography;

const StatCard = () => {
  const { data: usersData } = useGetAllUsersQuery();

  const totalUsers = usersData?.users?.length || 0;
  const onlineUsers =
    usersData?.users?.filter((user) => user.user_type === "online").length || 0;
  const offlineUsers = totalUsers - onlineUsers;



  const pieData = [
    { type: "Online Users", value: onlineUsers },
    { type: "Offline Users", value: offlineUsers },
  ];

  const colorMapping = {
    "Online Users": "#d3adf7",
    "Offline Users": "#595959",
  };
  
  const config = {
    data: pieData,
    angleField: "value",
    colorField: "type",
    color: ({ type }) => colorMapping[type], // Assign colors dynamically
    label: {
      type: "inner",
      offset: "-30%",
      content: ({ percent }) => `${(percent * 100).toFixed(0)}%`,
      style: { fontSize: 14, fill: "#fff" },
    },
    interactions: [{ type: "element-active" }],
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
