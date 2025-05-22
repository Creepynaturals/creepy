import { Card, Col, Typography, Select } from "antd";
import { BarChart, Bar, XAxis, ResponsiveContainer } from "recharts";
import { useState } from "react";
import moment from "moment";
import { useGetAllPaymentsQuery } from "../../../../frontend/src/Slices/AdminApi";

const { Title, Text } = Typography;
const { Option } = Select;

const ProfitCard = () => {
  const { data: paymentsData } = useGetAllPaymentsQuery();
  const [filter, setFilter] = useState("monthly");

  // Get start date based on filter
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

  // Extract and filter payments correctly
  const filteredPayments =
    paymentsData?.payments?.filter(
      (payment) =>
        payment.isPaid &&
        moment(payment.createdAt).isSameOrAfter(getStartDate()) // Use `createdAt` instead of `payment.date`
    ) || [];

  // Calculate total profit
  const totalProfit = filteredPayments.reduce(
    (acc, payment) => acc + payment.amount,
    0
  );

  // Group payments based on the selected filter
  const groupedData = {};
  filteredPayments.forEach((payment) => {
    let key;
    if (filter === "weekly") {
      key = moment(payment.createdAt).format("ddd"); // Mon, Tue, etc.
    } else if (filter === "monthly") {
      key = `Week ${Math.ceil(moment(payment.createdAt).date() / 7)}`; // Week number
    } else if (filter === "yearly") {
      key = moment(payment.createdAt).format("MMM"); // Jan, Feb, etc.
    }
    groupedData[key] = (groupedData[key] || 0) + payment.amount;
  });

  // Define labels to ensure all expected data points appear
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

  // Convert grouped data into an array for the chart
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
              Total Profit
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

        {/* Statistic */}
        <div>
          <Title level={3} className="mb-1">
            ₹{totalProfit.toLocaleString()}
          </Title>
        </div>

        {/* Bar Chart */}
        <div style={{ width: "100%", height: "80px", marginTop: "12px" }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
            >
              <XAxis
                dataKey="label"
                interval={0}
                axisLine={false}
                tickLine={false}
                height={30}
                tick={{ fontSize: 11, textAnchor: "middle" }}
              />
              <Bar dataKey="value" fill="#006d75" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </Col>
  );
};

export default ProfitCard;
