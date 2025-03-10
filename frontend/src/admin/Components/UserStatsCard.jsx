import { Card, Col, Select, Typography, Row } from "antd";
import { AreaChart, Area, XAxis, ResponsiveContainer } from "recharts";
import { useState } from "react";
import moment from "moment";
import { useGetAllUsersQuery } from "../../Slices/AdminApi"; // Adjust as needed

const { Title, Text } = Typography;
const { Option } = Select;

// Status Card Component with its own filter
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

  // Generate labels based on filter type
  const getLabels = () => {
    if (filter === "weekly") {
      return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    } else if (filter === "monthly") {
      return ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"];
    } else if (filter === "yearly") {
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
    }
    return [];
  };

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

  // Filter users based on created date, user type, and the selected range
  const filteredData =
    data?.filter((user) => {
      const dateMatch = moment(user.createdAt).isSameOrAfter(getStartDate());

      // Apply user type filter if provided
      if (userType) {
        if (userType === "online") {
          return dateMatch && user.user_type === "online";
        } else if (userType === "offline") {
          return dateMatch && user.user_type === "offline";
        } else if (userType === "verified") {
          return dateMatch && user.is_verified === true;
        }
      }

      return dateMatch;
    }) || [];

  // Function to get the time period key
  const getTimeKey = (date) => {
    if (filter === "weekly") {
      return moment(date).format("ddd"); // Mon, Tue, etc.
    } else if (filter === "monthly") {
      return `Week ${Math.ceil(moment(date).date() / 7)}`;
    } else if (filter === "yearly") {
      return moment(date).format("MMM"); // Jan, Feb, etc.
    }
    return "";
  };

  // Group users by time period
  const groupedData = {};
  const labels = getLabels();

  // Initialize all labels with 0
  labels.forEach((label) => {
    groupedData[label] = 0;
  });

  // Count users by time period
  filteredData.forEach((user) => {
    const timeKey = getTimeKey(user.createdAt);
    groupedData[timeKey] = (groupedData[timeKey] || 0) + 1;
  });

  // Convert data into chart format
  const chartData = labels.map((label) => ({
    label,
    value: groupedData[label] || 0,
  }));

  // Calculate total users
  const totalUsers = filteredData.length;

  return (
    <Col xs={24} sm={24} md={8} lg={8}>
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
        {/* Header with individual filter */}
        <div className="d-flex justify-between">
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

        {/* Total Users Count */}
        <div>
          <Title level={3} className="mb-1" style={{ color }}>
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
    <div>
      {/* Cards Row - Each with its own filter */}
      <Row gutter={[16, 16]}>
        <StatusCard
          title="Online Users"
          defaultFilter="monthly"
          data={users}
          userType="online"
          color="#52c41a"
          stroke="#52c41a"
          fill="#b7eb8f"
        />
        <StatusCard
          title="Offline Users"
          defaultFilter="monthly"
          data={users}
          userType="offline"
          color="#faad14"
          stroke="#faad14"
          fill="#ffd666"
        />
        <StatusCard
          title="Verified Users"
          defaultFilter="monthly"
          data={users}
          userType="verified"
          color="#1890ff"
          stroke="#1890ff"
          fill="#bae7ff"
        />
      </Row>
    </div>
  );
};

export default UserStatusCards;
