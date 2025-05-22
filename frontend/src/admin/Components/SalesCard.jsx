import { Card, Col, Typography, Select } from "antd";
import { AreaChart, Area, XAxis, ResponsiveContainer } from "recharts";
import { useState } from "react";
import moment from "moment";
import { useGetAllPaymentsQuery } from "../../../../frontend/src/Slices/AdminApi";

const { Title, Text } = Typography;
const { Option } = Select;

const SalesCard = () => {
  const { data: paymentsData } = useGetAllPaymentsQuery();
  const [filter, setFilter] = useState("monthly");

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

  const filteredSales =
    paymentsData?.payments?.filter(
      (payment) =>
        payment.isPaid &&
        moment(payment.paymentDate).isSameOrAfter(getStartDate())
    ) || [];

  const totalSales = filteredSales.length;

  const generateChartData = () => {
    let chartData = [];
    let labels = [];

    if (filter === "weekly") {
      labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
      const startOfWeek = moment().startOf("week");

      labels.forEach((dayLabel, index) => {
        const day = startOfWeek.clone().add(index, "days");
        const count = filteredSales.filter((payment) =>
          moment(payment.paymentDate).isSame(day, "day")
        ).length;

        chartData.push({
          label: dayLabel,
          value: count,
        });
      });
    } else if (filter === "monthly") {
      labels = ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"];

      labels.forEach((weekLabel, index) => {
        const weekNum = index + 1;
        const count = filteredSales.filter((payment) => {
          const paymentWeek = Math.ceil(moment(payment.paymentDate).date() / 7);
          return paymentWeek === weekNum;
        }).length;

        chartData.push({
          label: weekLabel,
          value: count,
        });
      });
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

      labels.forEach((month, index) => {
        const count = filteredSales.filter(
          (payment) => moment(payment.paymentDate).month() === index
        ).length;

        chartData.push({
          label: month,
          value: count,
        });
      });
    }

    return chartData;
  };

  const chartData = generateChartData();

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
        <div className="d-flex justify-between">
          <div>
            <Title level={5} className="mb-1 text-nowrap">
              Total Sales
            </Title>
            <Text type="secondary">
              {filter.charAt(0).toUpperCase() + filter.slice(1)} Report
            </Text>
          </div>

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

        <div>
          <Title level={3} className="mb-1">
            {totalSales.toLocaleString()}
          </Title>
        </div>

        <div style={{ width: "100%", height: "120px", marginTop: "12px" }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 30, left: 30, bottom: 20 }} // Increased margins
            >
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                interval={0}
                tick={{ fontSize: 11, textAnchor: "middle" }}
                height={30}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#006d75"
                fill="#006d75"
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
