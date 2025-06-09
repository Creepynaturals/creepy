import React from "react";
import { Table, Progress, Button, Image, Typography, Tag } from "antd";
import moment from "moment";
import { useNavigate, useParams } from "react-router-dom";
const { Text } = Typography;

const PurchasedCoursesTable = ({ purchasedCourses, courseStatus }) => {
  console.log(courseStatus,purchasedCourses,  "status"); 

  const navigate = useNavigate();
  

  const columns = [
    {
      title: "S.No",
      dataIndex: "serialNumber",
      align: "center",
      key: "serialNumber",
      width: 80,
      render: (text, record, index) => index + 1,
    },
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
          <Image
            src={record.course?.course_image}
            width={50}
            height={50}
            shape="square"
          />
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
        const lessons = course?.lessons || [];
        return (
          <Text>
            {lessons.length}
          </Text>
        );
      },
    },
    {
      title: "Progress",
      dataIndex: "course",
      key: "progress",
      render: (course) => {
        const courseId = course?._id;
        const courseProgress = courseStatus?.[courseId] || "Not Started"; 
    
        const statusColors = {
          "Completed": "green",
          "In Progress": "#ffc53d", 
          "Not Started": "red"
        };
    
        return (
          <Tag color={statusColors[courseProgress] || "default"}>
            {courseProgress}
          </Tag>
        );
      },
    },    
    {
      title: "Actions",
      key: "action",
      render: (_, record) => (
        <Button
          type="primary"
          onClick={() => navigate(`/course/${record.course?._id}`)}
          style={{ backgroundColor: "#006d75", borderColor: "#003a8c" }}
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
      rowKey={(record) => record.course?._id || Math.random()} 
      pagination={{ pageSize: 8 }}
      bordered
      scroll={{ x: true }}
    />
  );
};

export default PurchasedCoursesTable;
