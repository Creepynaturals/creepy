import React, { useState, useMemo } from "react";
import { Card, Typography, Select, Spin, Row, Col } from "antd";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import moment from "moment";
import { useGetAllPaymentsQuery } from "../../../../frontend/src/Slices/AdminApi";

const { Title } = Typography;
const { Option } = Select;

const TotalRevenueChart = () => {
  const { data, isLoading } = useGetAllPaymentsQuery();
  const [filter, setFilter] = useState("monthly");

  const filteredData = useMemo(() => {
    if (!data?.payments) return [];

    const payments = data.payments.filter((p) => p.isPaid); // Only include paid payments

    if (filter === "yearly") {
      const monthlyRevenue = Array(12).fill(0);
      payments.forEach((payment) => {
        const monthIndex = moment(payment.paymentDate).month();
        monthlyRevenue[monthIndex] += payment.amount;
      });

      return monthlyRevenue.map((value, index) => ({
        month: moment().month(index).format("MMM"),
        value,
      }));
    }

    if (filter === "monthly") {
      const daysInMonth = moment().daysInMonth();
      const dailyRevenue = Array(daysInMonth).fill(0);

      payments.forEach((payment) => {
        const paymentDate = moment(payment.paymentDate);
        if (paymentDate.isSame(moment(), "month")) {
          const dayIndex = paymentDate.date() - 1;
          dailyRevenue[dayIndex] += payment.amount;
        }
      });

      return dailyRevenue.map((value, index) => ({
        month: `${index + 1}`,
        value,
      }));
    }

    if (filter === "weekly") {
      const startOfWeek = moment().startOf("week");
      const dailyRevenue = Array(7).fill(0);

      payments.forEach((payment) => {
        const paymentDate = moment(payment.paymentDate);
        if (paymentDate.isSame(startOfWeek, "week")) {
          const dayIndex = paymentDate.diff(startOfWeek, "days");
          dailyRevenue[dayIndex] += payment.amount;
        }
      });

      return dailyRevenue.map((value, index) => ({
        month: moment().startOf("week").add(index, "days").format("ddd"),
        value,
      }));
    }

    return [];
  }, [data, filter]);

  return (
    <Card style={{ borderRadius: "10px", padding: "16px" }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        {/* Title */}
        <Col xs={24} sm={12}>
          <Title
            level={4}
            style={{ color: "#1f1f1f", textAlign: "center", marginBottom: 8 }}
          >
            Total Revenue
          </Title>
        </Col>

        {/* Filter Dropdown (responsive alignment) */}
        <Col xs={24} sm={12} style={{ textAlign: "center" }}>
          <Select
            value={filter}
            onChange={setFilter}
            style={{ width: "100%", maxWidth: 100 }}
          >
            <Option value="yearly">Yearly</Option>
            <Option value="monthly">Monthly</Option>
            <Option value="weekly">Weekly</Option>
          </Select>
        </Col>
      </Row>

      {/* Chart Section */}
      {isLoading ? (
        <Row justify="center" style={{ height: 300 }}>
          <Spin size="large" />
        </Row>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={filteredData}>
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value" fill="#d3adf7" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
};

export default TotalRevenueChart;
