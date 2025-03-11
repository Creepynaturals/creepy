import { Card, Col, Select, Typography, Row } from "antd";
import { AreaChart, Area, XAxis, ResponsiveContainer } from "recharts";
import { useState } from "react";
import { useSelector } from "react-redux";
import moment from "moment";
import {
  useGetAllUserCoursesQuery,
  useGetAllCourseStatusQuery,
  useGetUserProfileQuery,
} from "../../Slices/UserApi"; // API Hook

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
    if (filter === "monthly") return ["Week 1", "Week 2", "Week 3", "Week 4"];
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
        <div style={{ display: "flex", justifyContent: "space-between" }}>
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
          <AreaChart data={chartData}>
            <XAxis dataKey="label" />
            <Area type="monotone" dataKey="value" stroke={stroke} fill={fill} />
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

  const certificates = users?.user?.certificates || [];

  console.log(certificates, "certificates");
  console.log(courseStatus, "status");
  const purchases = coursesData?.purchases || [];

  const courses = Array.isArray(coursesData?.courses)
    ? coursesData.courses
    : [];
  console.log(courses, "Courses Data");
  console.log(courseStatus, "Course Status Data");

  const completedCourseIds = Object.keys(courseStatus || {}).filter(
    (courseId) => courseStatus[courseId] === "Completed"
  );

  console.log(completedCourseIds, "Completed Course IDs");

  const totalCourses = purchases.length;

  const completedCourses = courses.filter((course) =>
    completedCourseIds.includes(course._id)
  );

  const length = courseStatus ? Object.keys(courseStatus).length : 0;
  console.log(length); // Output: 3

  console.log(completedCourses, "Filtered Completed Courses");

  const certificatesEarned = certificates.length;

  const totalHoursSpent = purchases.reduce(
    (sum, p) =>
      sum +
      p.courses.reduce(
        (acc, c) => acc + (c?.course?.course_duration || 0), // Ensure a default value of 0
        0
      ),
    0
  );

  return (
    <div style={{ width: "100%", padding: "0 16px" }}>
      <Row gutter={[16, 16]} justify="center">
        <CourseCard
          title="Total Courses"
          defaultFilter="monthly"
          data={[{ date: new Date(), count: totalCourses }]}
          metric="count"
          color="#1890ff"
          stroke="#1890ff"
          fill="#bae7ff"
        />
        <CourseCard
          title="Completed Courses"
          defaultFilter="monthly"
          data={[{ date: new Date(), count: length }]}
          metric="count"
          color="#52c41a"
          stroke="#52c41a"
          fill="#b7eb8f"
        />
        {isOnlineUser && (
          <CourseCard
            title="Certificates Earned"
            defaultFilter="monthly"
            data={[{ date: new Date(), count: certificatesEarned }]}
            metric="count"
            color="#faad14"
            stroke="#faad14"
            fill="#ffd666"
          />
        )}
        <CourseCard
          title="Total Hours Spent"
          defaultFilter="monthly"
          data={[{ date: new Date(), hours_spent: totalHoursSpent / 60 }]} // Convert minutes to hours
          metric="hours_spent"
          color="#722ed1"
          stroke="#722ed1"
          fill="#d3adf7"
        />
      </Row>
    </div>
  );
};

export default CourseStatsCards;
