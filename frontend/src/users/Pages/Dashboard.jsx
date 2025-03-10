import React, { useState } from "react";
import { Card, Button, Row, Col, message, Typography } from "antd";
import {
  useAddToCartMutation,
  useGetAllUserCoursesQuery,
  useGetUserCoursesQuery,
} from "../../Slices/UserApi";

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
import CoursesTable from "../Components/CoursesTable";
import CourseStatsCards from "../Components/CourseStatsCard";

const { Title, Text } = Typography;

const Dashboard = () => {
  const { data, isLoading } = useGetUserCoursesQuery();
  const courses = data?.courses;
  const [addToCart, { isLoading: isAdding }] = useAddToCartMutation();
  const [loadingStates, setLoadingStates] = useState({});

  const { data: user } = useGetAllUserCoursesQuery();

  const userCourses =
    user?.purchases?.flatMap((purchase) =>
      purchase.courses.map((course) => ({
        ...course.course,
        validUntil: course.validUntil,
      }))
    ) || [];

  const handleAddToCart = async (courseId) => {
    if (userCourses.some((course) => course._id === courseId)) {
      message.warning("You have already purchased this course.");
      return;
    }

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

      <CourseStatsCards />

      <Title level={3} style={{ color: "#1890ff", marginTop: "20px" }}>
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

      <CoursesTable
        courses={courses}
        handleAddToCart={handleAddToCart}
        loadingStates={loadingStates}
        userCourses={userCourses}
      />
    </>
  );
};

export default Dashboard;
