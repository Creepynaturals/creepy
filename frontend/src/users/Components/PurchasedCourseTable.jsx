import React from "react";
import { Table, Progress, Button, Image, Typography } from "antd";
import moment from "moment";
import { useNavigate } from "react-router-dom";

const { Text } = Typography;

const PurchasedCoursesTable = ({ purchasedCourses }) => {
  console.log(purchasedCourses);
  const navigate = useNavigate();

  const columns = [
    {
      title: "Course",
      dataIndex: "course",
      key: "course",
      render: (_, record) => (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <Image src={record.course?.course_image}  width={50} height={50}  shape="square" />
          <div>
            <Text strong>{record.course?.course_title || "N/A"}</Text>
          </div>
        </div>
      ),
    },
    {
      title: "Price",
      dataIndex: "course",
      key: "price",
      render: (course) => <Text>₹{course?.price || "N/A"}</Text>,
    },
    {
      title: "Purchased Date",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => (
        <Text>{date ? moment(date).format("DD MMM YYYY") : "N/A"}</Text>
      ),
    },
    {
      title: "Lessons",
      dataIndex: "course",
      key: "lessons",
      render: (course) => {
        const lessons = course?.lessons || []; // Ensure lessons is an array
        const completedLessons = lessons.filter(
          (lesson) => lesson.completed
        ).length;
        return (
          <Text>
            {completedLessons}/{lessons.length} Completed
          </Text>
        );
      },
    },
    {
      title: "Progress",
      dataIndex: "progress",
      key: "progress",
      render: (progress) => (
        <Progress
          percent={progress || 0}
          status="active"
          strokeColor="#52c41a"
          style={{ width: 100 }}
        />
      ),
    },
    {
      title: "Actions",
      key: "action",
      render: (_, record) => (
        <Button
          type="primary"
          onClick={() => navigate(`/course/${record.course?._id}`)}
        >
          View Course
        </Button>
      ),
    },
  ];

  return (
    <Table
      dataSource={purchasedCourses}
      columns={columns}
      rowKey={(record) => record.course?._id || Math.random()} // Ensure unique key
      pagination={{ pageSize: 5 }}
      bordered
      scroll={{ x: true }}
    />
  );
};

export default PurchasedCoursesTable;
