import React, { useState } from "react";
import { Card, Button, Row, Col, message, Typography } from "antd";
import { useAddToCartMutation, useGetAllUserCoursesQuery } from "../../Slices/UserApi";
import { useGetAllCoursesQuery } from "../../Slices/AdminApi";
import {
  ShoppingCartOutlined,
  FileTextOutlined,
  TrophyOutlined,
  ClockCircleOutlined,
  BookOutlined,
} from "@ant-design/icons";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import AvailableCourses from "./AvailableCourse";

const { Title, Text } = Typography;

const Dashboard = () => {
  const { data, isLoading } = useGetAllCoursesQuery();
  const courses = data?.courses;
  const [addToCart, { isLoading: isAdding }] = useAddToCartMutation();
  const [loadingStates, setLoadingStates] = useState({});

  const { data: user } = useGetAllUserCoursesQuery();

  const userCourses = user?.purchases?.flatMap((purchase) =>
    purchase.courses.map(course => ({
      ...course.course,  // Spread course details
      validUntil: course.validUntil  // Include the validity period
    }))
  ) || [];


  const handleAddToCart = async (courseId) => {
    setLoadingStates((prev) => ({ ...prev, [courseId]: true }));
    try {
      await addToCart({ courseId }).unwrap();
      message.success("Course added to cart successfully!");
    } catch (error) {
      message.error(error.data?.message || "Failed to add course to cart.");
    } finally {
      setLoadingStates((prev) => ({ ...prev, [courseId]: false }));
    }
  };

  // Summary Data
  const summaryData = [
    {
      title: "My Course List",
      value: userCourses?.length || 0,
      icon: <BookOutlined />,
      color: "#1890ff",
    },
    {
      title: "Completed Courses",
      value: 0,
      icon: <TrophyOutlined />,
      color: "#52c41a",
    },
    {
      title: "Certificates Earned",
      value: 0,
      icon: <FileTextOutlined />,
      color: "#faad14",
    },
    {
      title: "Total Hours Spent",
      value: 60,
      icon: <ClockCircleOutlined />,
      color: "#722ed1",
    },
  ];

  // Chart Data (Dummy Data)
  const courseCompletionData = [
    { month: "Jan", wellnessCare: 80, faceCare: 20, soapMaking: 5 },
    { month: "Feb", wellnessCare: 60, faceCare: 30, soapMaking: 15 },
    { month: "Mar", wellnessCare: 50, faceCare: 40, soapMaking: 25 },
    { month: "Apr", wellnessCare: 70, faceCare: 50, soapMaking: 30 },
    { month: "May", wellnessCare: 90, faceCare: 60, soapMaking: 35 },
    { month: "Jun", wellnessCare: 60, faceCare: 40, soapMaking: 25 },
    { month: "Jul", wellnessCare: 50, faceCare: 30, soapMaking: 20 },
    { month: "Aug", wellnessCare: 70, faceCare: 50, soapMaking: 30 },
    { month: "Sep", wellnessCare: 85, faceCare: 65, soapMaking: 45 },
    { month: "Oct", wellnessCare: 75, faceCare: 55, soapMaking: 40 },
    { month: "Nov", wellnessCare: 80, faceCare: 60, soapMaking: 50 },
    { month: "Dec", wellnessCare: 90, faceCare: 70, soapMaking: 55 },
  ];

  return (
    <>
      {/* Summary Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: "20px" }}>
        {summaryData.map((item, index) => (
          <Col key={index} xs={24} sm={12} md={6}>
            <Card
              bordered={false}
              style={{
                textAlign: "center",
                boxShadow: "0px 4px 8px rgba(0,0,0,0.1)",
              }}
            >
              <div style={{ fontSize: "32px", color: item.color }}>
                {item.icon}
              </div>
              <Title level={5}>{item.title}</Title>
              <Title level={3} style={{ color: item.color }}>
                {item.value}
              </Title>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Line Chart */}
      <Title level={3} style={{ color: "#1890ff" }}>
        Course Completion
      </Title>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart
          data={courseCompletionData}
          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
        >
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="wellnessCare"
            stroke="#1890ff"
            name="Wellness Care"
          />
          <Line
            type="monotone"
            dataKey="faceCare"
            stroke="#52c41a"
            name="Face Care"
          />
          <Line
            type="monotone"
            dataKey="soapMaking"
            stroke="#fa541c"
            name="Soap Making"
          />
        </LineChart>
      </ResponsiveContainer>

      <AvailableCourses />

      {/* Course Listing */}
      <Title level={2}>Available Courses</Title>
      <Row gutter={[24, 24]}>
        {courses?.map((course) => (
          <Col key={course._id} xs={24} sm={12} md={8} lg={6}>
            <Card
              title={
                <Title level={5}>
                  {course.course_title || "Unnamed Course"}
                </Title>
              }
              cover={
                <img
                  alt={course.course_title}
                  src={course.course_image}
                  style={{
                    height: "180px",
                    objectFit: "cover",
                    borderRadius: "8px",
                  }}
                />
              }
              actions={[
                <Button
                  type="primary"
                  icon={<ShoppingCartOutlined />}
                  loading={loadingStates[course._id] || false}
                  onClick={() => handleAddToCart(course._id)}
                >
                  Add to Cart
                </Button>,
              ]}
              style={{
                borderRadius: "10px",
                boxShadow: "0px 4px 8px rgba(0,0,0,0.1)",
              }}
            >
              <Text>{course.description}</Text>
              <p>
                <strong>Price:</strong> ₹{course.price}
              </p>
            </Card>
          </Col>
        ))}
      </Row>
    </>
  );
};

export default Dashboard;
