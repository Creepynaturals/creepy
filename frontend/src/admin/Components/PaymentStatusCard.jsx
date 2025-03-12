import { Card, Col, Select, Typography, Row } from "antd";
import { AreaChart, Area, XAxis, ResponsiveContainer } from "recharts";
import { useState } from "react";
import moment from "moment";
import { useGetAllPaymentsQuery } from "../../../../frontend/src/Slices/AdminApi"; // Adjust as needed

const { Title, Text } = Typography;
const { Option } = Select;

// Reusable Payment Status Card Component
const PaymentStatusCard = ({
  title,
  defaultFilter,
  data,
  color,
  stroke,
  fill,
}) => {
  const [filter, setFilter] = useState(defaultFilter);

  // Get Labels Based on Filter Type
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

  // Get Start Date Based on Filter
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

  // Function to Get Time Period Key
  const getTimeKey = (date) => {
    if (filter === "weekly") return moment(date).format("ddd"); // Mon, Tue, etc.
    if (filter === "monthly")
      return `Week ${Math.ceil(moment(date).date() / 7)}`;
    if (filter === "yearly") return moment(date).format("MMM"); // Jan, Feb, etc.
    return "";
  };

  // Group Data for Chart
  const groupedData = {};
  const labels = getLabels();
  labels.forEach((label) => (groupedData[label] = 0));

  data?.forEach((payment) => {
    const timeKey = getTimeKey(payment.createdAt);
    groupedData[timeKey] = (groupedData[timeKey] || 0) + 1;
  });

  // Convert Data to Chart Format
  const chartData = labels.map((label) => ({
    label,
    value: groupedData[label] || 0,
  }));

  return (
    <Col xs={24} sm={12} md={12} lg={8} xl={6} xxl={6}>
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
        {/* Header with Filter */}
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

        {/* Total Payments Count */}
        <div>
          <Title level={3} className="mb-1" style={{ color }}>
            {data.length.toLocaleString()}
          </Title>
        </div>

        {/* Chart */}
        <div style={{ width: "100%", height: "100px", marginTop: "12px" }}>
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

// Main Payment Cards Component
const PaymentStatusCards = () => {
  const { data: paymentData } = useGetAllPaymentsQuery();
  const payments = paymentData?.payments || [];

  // Filtered Data
  const totalPayments = payments;
  const onlinePayments = payments.filter((p) => p.bookingType === "Online");
  const offlinePayments = payments.filter((p) => p.bookingType === "Offline");
  const completedPayments = payments.filter((p) =>
    p.bookingType === "Offline"
      ? p.offline_payment?.status?.toLowerCase() === "completed"
      : p.payment?.status?.toLowerCase() === "completed"
  );

  return (
    <div style={{ width: "100%" }}>
      <div className="container-fluid">
        <Row gutter={[24, 24]} style={{ margin: "0 auto", maxWidth: "1600px" }}>
          <PaymentStatusCard
            title="Total Payments"
            defaultFilter="monthly"
            data={totalPayments}
            color="#722ed1"
            stroke="#722ed1"
            fill="#d3adf7"
          />
          <PaymentStatusCard
            title="Online Payments"
            defaultFilter="monthly"
            data={onlinePayments}
            color="#1890ff"
            stroke="#1890ff"
            fill="#91d5ff"
          />
          <PaymentStatusCard
            title="Offline Payments"
            defaultFilter="monthly"
            data={offlinePayments}
            color="#faad14"
            stroke="#faad14"
            fill="#ffe58f"
          />
          <PaymentStatusCard
            title="Completed Payments"
            defaultFilter="monthly"
            data={completedPayments}
            color="#52c41a"
            stroke="#52c41a"
            fill="#b7eb8f"
          />
        </Row>
      </div>
    </div>
  );
};

export default PaymentStatusCards;
