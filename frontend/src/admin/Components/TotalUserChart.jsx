import React, { useMemo, useState } from "react";
import { Card, Typography, Spin, Row, Col, Select } from "antd";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useGetAllUsersQuery } from "../../../../frontend/src/Slices/AdminApi";
import moment from "moment";

const { Title } = Typography;
const { Option } = Select;

const TotalUsersChart = () => {
  const { data: usersData, isLoading } = useGetAllUsersQuery();
  const [timeRange, setTimeRange] = useState("monthly"); // Default filter is "Monthly"

  // Function to generate data for different time filters
  const chartData = useMemo(() => {
    if (!usersData?.users) return [];

    const now = moment();

    if (timeRange === "yearly") {
      // Yearly Data - Group users by year
      const usersByYear = [];
      for (let i = 4; i >= 0; i--) {
        const year = now.clone().subtract(i, "years").format("YYYY");
        const usersInYear = usersData.users.filter((user) =>
          moment(user.createdAt).isSame(year, "year")
        );

        usersByYear.push({
          month: year,
          online: usersInYear.filter((u) => u.user_type === "online").length,
          offline:
            usersInYear.length -
            usersInYear.filter((u) => u.user_type === "online").length,
        });
      }
      return usersByYear;
    }

    if (timeRange === "weekly") {
      // Weekly Data - Group users by last 7 days
      const usersByWeek = [];
      for (let i = 6; i >= 0; i--) {
        const day = now.clone().subtract(i, "days").format("ddd");
        const usersInDay = usersData.users.filter((user) =>
          moment(user.createdAt).isSame(now.clone().subtract(i, "days"), "day")
        );

        usersByWeek.push({
          month: day,
          online: usersInDay.filter((u) => u.user_type === "online").length,
          offline:
            usersInDay.length -
            usersInDay.filter((u) => u.user_type === "online").length,
        });
      }
      return usersByWeek;
    }

    // Default: Monthly Data - Group users by month
    return Array(12)
      .fill(null)
      .map((_, index) => {
        const monthName = moment().month(index).format("MMM");
        const usersInMonth = usersData.users.filter((user) =>
          moment(user.createdAt).isSame(moment().month(index), "month")
        );

        return {
          month: monthName,
          online: usersInMonth.filter((u) => u.user_type === "online").length,
          offline:
            usersInMonth.length -
            usersInMonth.filter((u) => u.user_type === "online").length,
        };
      });
  }, [usersData, timeRange]);

  return (
    <Card style={{ borderRadius: "10px", padding: "16px" }}>
      {/* Title & Filter Dropdown */}
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12}>
          <Title
            level={4}
            style={{ color: "#1f1f1f", textAlign: "center", marginBottom: 8 }}
          >
            Total Users
          </Title>
        </Col>
        <Col xs={24} sm={12} style={{ textAlign: "right" }}>
          <Select
            value={timeRange}
            onChange={(value) => setTimeRange(value)}
            style={{ width: 100 }}
          >
            <Option value="weekly">Weekly</Option>
            <Option value="monthly">Monthly</Option>
            <Option value="yearly">Yearly</Option>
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
          <LineChart data={chartData}>
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="online"
              stroke="#d3adf7"
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="offline"
              stroke="#8c8c8c"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
};

export default TotalUsersChart;
