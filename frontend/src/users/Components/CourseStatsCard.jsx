import { Card, Col, Select, Typography, Row } from "antd";
import { AreaChart, Area, XAxis, ResponsiveContainer } from "recharts";
import { useState } from "react";
import { useSelector } from "react-redux";
import moment from "moment";
import {
  useGetAllUserCoursesQuery,
  useGetAllCourseStatusQuery,
  useGetUserProfileQuery,
} from "../../../../frontend/src/Slices/UserApi";

const { Title, Text } = Typography;
const { Option } = Select;

const CourseCard = ({
  title,
  defaultFilter,
  data,
  color,
  stroke,
  fill,
  metric,
}) => {
  const [filter, setFilter] = useState(defaultFilter);

  const getLabels = () => {
    if (filter === "weekly")
      return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    if (filter === "monthly")
      return ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"];
    if (filter === "yearly")
      return [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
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

  const filteredData = data?.filter((item) =>
    moment(item.date).isSameOrAfter(getStartDate())
  );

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

  filteredData?.forEach((item) => {
    const timeKey = getTimeKey(item.date);
    groupedData[timeKey] = (groupedData[timeKey] || 0) + item[metric];
  });

  const chartData = labels.map((label) => ({
    label,
    value: groupedData[label] || 0,
  }));

  const totalValue = filteredData.reduce((sum, item) => sum + item[metric], 0);

  return (
    <Col xs={24} sm={12} md={8} lg={6} xl={6} xxl={6}>
      <Card hoverable>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <div>
            <Title level={5}>{title}</Title>
            <Text type="secondary">
              {filter.charAt(0).toUpperCase() + filter.slice(1)} Report
            </Text>
          </div>
          <Select
            value={filter}
            onChange={setFilter}
            style={{ width: 120 }}
            size="small"
          >
            <Option value="weekly">Weekly</Option>
            <Option value="monthly">Monthly</Option>
            <Option value="yearly">Yearly</Option>
          </Select>
        </div>

        <Title level={3} style={{ color }}>
          {totalValue.toLocaleString()}
        </Title>

        <ResponsiveContainer width="100%" height={100}>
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
      </Card>
    </Col>
  );
};

const CourseStatsCards = () => {
  const { data: coursesData } = useGetAllUserCoursesQuery();
  const { data: courseStatus } = useGetAllCourseStatusQuery();
  const { data: users } = useGetUserProfileQuery();
  const userInfo = useSelector((state) => state.userAuth.userInfo);
  const isOnlineUser = userInfo?.user_type === "online";

  const purchases = coursesData?.purchases || [];
  const certificates = users?.user?.certificates || [];

  // 📊 Total Courses Purchased (by purchase date)
  const totalCoursesData = purchases.map((purchase) => ({
    date: purchase.createdAt,
    count: 1,
  }));

  // 📊 Completed Courses (by certificate issued date)
  const completedCoursesData = certificates.map((cert) => ({
    date: cert.issuedOn,
    count: 1,
  }));

  // 📊 Certificates Earned (same as completed courses)
  const certificatesData = certificates.map((cert) => ({
    date: cert.issuedOn,
    count: 1,
  }));

  // 📊 Hours Spent (by course purchase date)
  const hoursSpentData = purchases.flatMap((purchase) =>
    purchase.courses.map((c) => ({
      date: purchase.createdAt,
      hours_spent: c?.course?.course_duration
        ? c.course.course_duration / 60
        : 0,
    }))
  );

  return (
    <div className="w-full px-4">
      <Row gutter={[16, 16]} justify="center">
        <CourseCard
          title="Total Courses"
          defaultFilter="monthly"
          data={totalCoursesData}
          metric="count"
          color="#006d75"
          stroke="#006d75"
          fill="#006d75"
        />
        <CourseCard
          title="Completed Courses"
          defaultFilter="monthly"
          data={completedCoursesData}
          metric="count"
          color="#006d75"
          stroke="#006d75"
          fill="#006d75"
        />
        {isOnlineUser && (
          <CourseCard
            title="Certificates Earned"
            defaultFilter="monthly"
            data={certificatesData}
            metric="count"
            color="#006d75"
            stroke="#006d75"
            fill="#006d75"
          />
        )}
        <CourseCard
          title="Total Hours Spent"
          defaultFilter="monthly"
          data={hoursSpentData}
          metric="hours_spent"
          color="#006d75"
          stroke="#006d75"
          fill="#006d75"
        />
      </Row>
    </div>
  );
};

export default CourseStatsCards;
