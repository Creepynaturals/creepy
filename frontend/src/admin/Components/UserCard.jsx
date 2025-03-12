import { Card, Col, Statistic, Typography, Select } from "antd";
import { AreaChart, Area, XAxis, ResponsiveContainer } from "recharts";
import { useState } from "react";
import moment from "moment";
import { useGetAllUsersQuery } from "../../../../frontend/src/Slices/AdminApi"; // Adjust as needed

const { Title, Text } = Typography;
const { Option } = Select;

const UsersCard = () => {
  const { data: usersData } = useGetAllUsersQuery();
  const [filter, setFilter] = useState("monthly");

  // Get the start date based on the selected filter
  const getStartDate = () => {
    switch (filter) {
      case "weekly":
        return moment().startOf("week");
      case "monthly":
        return moment().startOf("month");
      case "yearly":
        return moment().startOf("year");
      default:
        return moment().startOf("week");
    }
  };

  // Filter users based on created date and the selected range
  const filteredUsers =
    usersData?.users?.filter((user) =>
      moment(user.createdAt).isSameOrAfter(getStartDate())
    ) || [];

  // Total users count in selected time range
  const totalUsers = filteredUsers.length;

  // Group users by day, week, or month for graph
  const groupedData = {};
  filteredUsers.forEach((user) => {
    let key;
    if (filter === "weekly") {
      key = moment(user.createdAt).format("ddd"); // Mon, Tue, etc.
    } else if (filter === "monthly") {
      key = `Week ${Math.ceil(moment(user.createdAt).date() / 7)}`;
    } else if (filter === "yearly") {
      key = moment(user.createdAt).format("MMM"); // Jan, Feb, etc.
    }
    groupedData[key] = (groupedData[key] || 0) + 1;
  });

  // Labels for x-axis
  let labels = [];
  if (filter === "weekly") {
    labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  } else if (filter === "monthly") {
    labels = ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"];
  } else if (filter === "yearly") {
    labels = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
  }

  // Convert grouped data into an array for the wave graph
  const chartData = labels.map((label) => ({
    label,
    value: groupedData[label] || 0, // Ensure missing values default to 0
  }));

  return (
    <Col xs={24} sm={12} md={8} lg={6}>
      <Card
        className="shadow-lg border-0 relative"
        hoverable
        style={{
          height: "100%",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Header */}
        <div className="d-flex justify-between">
          <div>
            <Title level={5} className="mb-1 text-nowrap">
              Total Users
            </Title>
            <Text type="secondary">
              {filter.charAt(0).toUpperCase() + filter.slice(1)} Report
            </Text>
          </div>

          {/* Filter Dropdown */}
          <Select
            defaultValue="monthly"
            onChange={(value) => setFilter(value)}
            size="small"
            style={{ width: 100 }}
          >
            <Option value="weekly">Weekly</Option>
            <Option value="monthly">Monthly</Option>
            <Option value="yearly">Yearly</Option>
          </Select>
        </div>

        {/* Total Users Count */}
        <div>
          <Title level={3} className="mb-1">
            {totalUsers.toLocaleString()}
          </Title>
        </div>

        {/* Wave Graph */}
        <div style={{ width: "100%", height: "80px", marginTop: "12px" }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <XAxis dataKey="label" axisLine={false} tickLine={false} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#9254de"
                fill="#d3adf7"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </Col>
  );
};

export default UsersCard;
