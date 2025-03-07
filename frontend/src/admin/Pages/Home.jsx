import React from "react";
import { Row, Col, Grid } from "antd";

import StatCard from "../Components/StatCard";
import TotalRevenueChart from "../Components/TotalRevenueChart";
import TotalUsersChart from "../Components/TotalUserChart";

const { useBreakpoint } = Grid;

const AdminHome = () => {
  const screens = useBreakpoint();

  return (
    <div style={{ padding: "20px" }}>
      <StatCard />

      <Row gutter={[16, 16]} style={{ marginTop: "20px" }}>
        <Col xs={24} sm={24} md={12} lg={12} xl={12}>
          <TotalUsersChart />
        </Col>
        <Col xs={24} sm={24} md={12} lg={12} xl={12}>
          <TotalRevenueChart />
        </Col>
      </Row>
    </div>
  );
};

export default AdminHome;
