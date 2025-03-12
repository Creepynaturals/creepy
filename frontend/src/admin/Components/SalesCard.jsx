import { Card, Col, Statistic, Typography, Select } from "antd";
import { AreaChart, Area, XAxis, ResponsiveContainer } from "recharts";
import { useState } from "react";
import moment from "moment";
import { useGetAllPaymentsQuery } from "../../../../frontend/src/Slices/AdminApi"; // Adjust as needed

const { Title, Text } = Typography;
const { Option } = Select;

const SalesCard = () => {
  const { data: paymentsData } = useGetAllPaymentsQuery();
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

  // Filter out paid purchases within the selected range
  const filteredSales =
    paymentsData?.payments?.filter(
      (payment) =>
        payment.isPaid &&
        moment(payment.paymentDate).isSameOrAfter(getStartDate())
    ) || [];

  // Total count of purchases
  const totalSales = filteredSales.length;

  // Grouping sales based on selected filter
  const groupedData = {};
  filteredSales.forEach((payment) => {
    let key;
    if (filter === "weekly") {
      key = moment(payment.paymentDate).format("ddd"); // Mon, Tue, etc.
    } else if (filter === "monthly") {
      key = `Week ${Math.ceil(moment(payment.paymentDate).date() / 7)}`;
    } else if (filter === "yearly") {
      key = moment(payment.paymentDate).format("MMM"); // Jan, Feb, etc.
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
              Total Sales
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

        {/* Total Sales Count */}
        <div>
          <Title level={3} className="mb-1">
            {totalSales.toLocaleString()}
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

export default SalesCard;
