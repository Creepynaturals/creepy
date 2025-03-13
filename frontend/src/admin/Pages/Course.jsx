import React, { useState } from "react";
import {
  Button,
  Row,
  Table,
  Typography,
  Spin,
  Tag,
  message,
  Modal,
  Space,
  Empty,
  Image,
} from "antd";
import {
  PlusOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  DollarOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import CourseModal from "../../../../frontend/src/admin/Components/CourseModal";
import EditCourseModal from "../../../../frontend/src/admin/Components/EditCourseModal";
import {
  useGetAllCoursesQuery,
  useDeleteCourseMutation,
  useGetAllCategoriesQuery,
} from "../../../../frontend/src/Slices/AdminApi";

const { Title } = Typography;

const AdminCourse = () => {
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [isLessonsModalOpen, setIsLessonsModalOpen] = useState(false);
  const navigate = useNavigate();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentCourse, setCurrentCourse] = useState(null);

  const { data, isLoading, isError, refetch } = useGetAllCoursesQuery();
  const courses = data?.courses || [];

  const [deleteCourse, { isLoading: isDeleting }] = useDeleteCourseMutation();

  const { data: category } = useGetAllCategoriesQuery();
  console.log(category);
  const categories = category?.categories;
  console.log(categories);
  const handleNext = () => {
    setIsCourseModalOpen(false);
    setIsLessonsModalOpen(true);
  };

  const handleCloseCourse = () => {
    setIsCourseModalOpen(false);
  };

  const handleCloseLessons = () => {
    setIsLessonsModalOpen(false);
  };

  const onCourseCreated = () => {
    message.success("Course created successfully");
    setIsLessonsModalOpen(false);
    refetch();
  };

  const handleEditCourse = (course) => {
    setCurrentCourse(course);
    setIsEditModalOpen(true);
  };

  const handleDeleteCourse = async (courseId) => {
    Modal.confirm({
      title: "Are you sure you want to delete this course?",
      content: "This action cannot be undone.",
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      async onOk() {
        try {
          await deleteCourse(courseId).unwrap();
          message.success("Course deleted successfully");
          refetch();
        } catch (error) {
          message.error("Failed to delete course");
        }
      },
    });
  };

  const columns = [
    {
      title: "Course Image",
      dataIndex: "course_image",
      key: "course_image",
      align: "center",

      render: (text) => (
        <Image
          src={text}
          alt="Course"
          style={{ width: "60px", height: "40px", objectFit: "cover" }}
        />
      ),
    },
    {
      title: "Course Name",
      dataIndex: "course_title",
      key: "course_title",
      align: "center",

      render: (text) =>
        text && text !== '"estytryt"'
          ? text.replace(/"/g, "")
          : "No title available",
    },
    {
      title: "Duration",
      dataIndex: "course_duration",
      key: "course_duration",
      align: "center",

      render: (text) => (
        <Tag color="blue" icon={<ClockCircleOutlined />}>
          {text} mins
        </Tag>
      ),
    },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
      align: "center",

      render: (text) => <Tag color="green">₹ {text}</Tag>,
    },
    {
      title: "Lessons",
      dataIndex: "lessons",
      key: "lessons",
      align: "center",

      render: (lessons) =>
        `${lessons?.length || 0} ${
          lessons?.length === 1 ? "lesson" : "lessons"
        }`,
    },
    {
      title: "Actions",
      key: "actions",
      align: "center",

      render: (_, record) => (
        <Space>
          <Button
            icon={<EyeOutlined />}
            style={{ marginRight: 10, cursor: "pointer" }}
            onClick={() => navigate(`/admin/course/${record._id}`)}
          />

          <Button
            icon={<EditOutlined />}
            style={{ marginRight: 10, cursor: "pointer" }}
            onClick={() => handleEditCourse(record)}
          />
          <Button
            icon={<DeleteOutlined />}
            style={{ color: "red", cursor: "pointer" }}
            onClick={() => handleDeleteCourse(record._id)}
          />
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: "20px" }}>
      <Row
        justify="space-between"
        align="middle"
        style={{ marginBottom: "24px" }}
      >
        <Title level={2} style={{ margin: 0 }}>
          Course Details
        </Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setIsCourseModalOpen(true)}
          style={{
            backgroundColor: "#0c0847",
            borderColor: "#0c0847",
          }}
        >
          Add Course
        </Button>
      </Row>

      {isLoading ? (
        <Spin size="large" />
      ) : isError ? (
        <Empty description="Failed to load Courses" />
      ) : (
        <Table
          columns={columns}
          dataSource={courses}
          rowKey="_id"
          loading={isDeleting}
          pagination={{ pageSize: 5 }}
          scroll={{ x: "max-content" }}
          responsive
        />
      )}

      <CourseModal
        isCourseModalOpen={isCourseModalOpen}
        isLessonsModalOpen={isLessonsModalOpen}
        onCloseCourse={handleCloseCourse}
        onCloseLessons={handleCloseLessons}
        onNext={handleNext}
        onCourseCreated={onCourseCreated}
        categories={categories}
      />

      <EditCourseModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        courseData={currentCourse}
        categories={categories}
        onCourseUpdated={() => {
          refetch();
          message.success("Course updated successfully");
        }}
      />
    </div>
  );
};

export default AdminCourse;
