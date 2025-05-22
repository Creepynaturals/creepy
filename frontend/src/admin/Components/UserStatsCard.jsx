import { Card, Col, Select, Typography, Row } from "antd";
import { AreaChart, Area, XAxis, ResponsiveContainer } from "recharts";
import { useState } from "react";
import moment from "moment";
import { useGetAllUsersQuery } from "../../../../frontend/src/Slices/AdminApi"; // Adjust as needed

const { Title, Text } = Typography;
const { Option } = Select;

const StatusCard = ({
  title,
  defaultFilter,
  data,
  color,
  stroke,
  fill,
  userType,
}) => {
  const [filter, setFilter] = useState(defaultFilter);

  const getLabels = () => {
    if (filter === "weekly")
      return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    if (filter === "monthly")
      return ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"];
    if (filter === "yearly")
      return [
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
    return [];
  };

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

  const filteredData =
    data?.filter((user) => {
      const dateMatch = moment(user.createdAt).isSameOrAfter(getStartDate());
      if (userType) {
        if (userType === "online")
          return dateMatch && user.user_type === "online";
        if (userType === "offline")
          return dateMatch && user.user_type === "offline";
        if (userType === "verified")
          return dateMatch && user.is_verified === true;
      }
      return dateMatch;
    }) || [];

  const getTimeKey = (date) => {
    if (filter === "weekly") return moment(date).format("ddd");
    if (filter === "monthly")
      return `Week ${Math.ceil(moment(date).date() / 7)}`;
    if (filter === "yearly") return moment(date).format("MMM");
    return "";
  };

  const groupedData = {};
  const labels = getLabels();
  labels.forEach((label) => {
    groupedData[label] = 0;
  });

  filteredData.forEach((user) => {
    const timeKey = getTimeKey(user.createdAt);
    groupedData[timeKey] = (groupedData[timeKey] || 0) + 1;
  });

  const chartData = labels.map((label) => ({
    label,
    value: groupedData[label] || 0,
  }));

  const totalUsers = filteredData.length;

  return (
    <Col xs={24} sm={12} md={8} lg={8} xl={8} xxl={8}>
      <Card
        className="shadow-lg border-0 relative"
        hoverable
        style={{
          height: "100%",
          minHeight: "220px",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "10px",
          }}
        >
          <div>
            <Title level={5} className="mb-1 text-nowrap">
              {title}
            </Title>
            <Text type="secondary">
              {filter.charAt(0).toUpperCase() + filter.slice(1)} Report
            </Text>
          </div>
          <div>
            <Select
              value={filter}
              onChange={(value) => setFilter(value)}
              style={{ width: 120 }}
              size="small"
            >
              <Option value="weekly">Weekly</Option>
              <Option value="monthly">Monthly</Option>
              <Option value="yearly">Yearly</Option>
            </Select>
          </div>
        </div>

        <div>
          <Title level={3} className="mb-1" style={{ color }}>
            {totalUsers.toLocaleString()}
          </Title>
        </div>

        <div style={{ width: "100%", height: "100px", marginTop: "12px" }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 30, left: 30, bottom: 20 }}
            >
              <XAxis
                dataKey="label"
                interval={0}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, textAnchor: "middle" }}
                height={30}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke={stroke}
                fill={fill}
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </Col>
  );
};

const UserStatusCards = () => {
  const { data: usersData } = useGetAllUsersQuery();
  const users = usersData?.users || [];

  return (
    <div style={{ width: "100%", padding: "0 16px" }}>
      <Row gutter={[16, 16]} justify="center">
        <StatusCard
          title="Total Users"
          defaultFilter="monthly"
          data={users}
          userType="total"
          color="#006d75"
          stroke="#006d75"
          fill="#006d75"
        />
        <StatusCard
          title="Online Users"
          defaultFilter="monthly"
          data={users}
          userType="online"
          color="#006d75"
          stroke="#006d75"
          fill="#006d75"
        />
        <StatusCard
          title="Offline Users"
          defaultFilter="monthly"
          data={users}
          userType="offline"
          color="#006d75"
          stroke="#006d75"
          fill="#006d75"
        />
      </Row>
    </div>
  );
};

export default UserStatusCards;
