import React, { useState, useEffect } from "react";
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
  Select,
  Input,
  Col,
} from "antd";
import {
  PlusOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  DollarOutlined,
  ClockCircleOutlined,
  SearchOutlined,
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
const { Option } = Select;

const AdminCourse = () => {
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [isLessonsModalOpen, setIsLessonsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentCourse, setCurrentCourse] = useState(null);
  
  // Key to force modal re-render and clear cache
  const [modalKey, setModalKey] = useState(0);
  
  // Pagination and filtering states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);
  
  const navigate = useNavigate();

  const { data, isLoading, isError, refetch } = useGetAllCoursesQuery();
  const courses = data?.courses || [];

  const [deleteCourse, { isLoading: isDeleting }] = useDeleteCourseMutation();

  const { data: category } = useGetAllCategoriesQuery();
  const categories = category?.categories;

  const handleNext = () => {
    setIsCourseModalOpen(false);
    setIsLessonsModalOpen(true);
  };

  const handleCloseCourse = () => {
    setIsCourseModalOpen(false);
    // Force modal re-render to clear cache
    setModalKey(prev => prev + 1);
  };

  const handleCloseLessons = () => {
    setIsLessonsModalOpen(false);
    // Force modal re-render to clear cache
    setModalKey(prev => prev + 1);
  };

  const onCourseCreated = () => {
    message.success("Course created successfully");
    setIsLessonsModalOpen(false);
    // Force modal re-render to clear cache
    setModalKey(prev => prev + 1);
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

  // Filter courses based on search term and category
  const filteredCourses = courses.filter((course) => {
    const matchesSearch = course.course_title
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());
    
    const matchesCategory = !selectedCategory || 
      course.category?._id === selectedCategory ||
      course.category?.name === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory]);

  const columns = [
    {
      title: "S.No",
      key: "serialNumber",
      align: "center",
      width: 80,
      render: (text, record, index) => 
        (currentPage - 1) * pageSize + index + 1,
    },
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

  const handleTableChange = (pagination) => {
    setCurrentPage(pagination.current);
    setPageSize(pagination.pageSize);
  };

  const paginationConfig = {
    current: currentPage,
    pageSize: pageSize,
    total: filteredCourses.length,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total, range) => 
      `${range[0]}-${range[1]} of ${total} courses`,
    pageSizeOptions: ['10', '20', '50', '100'],
    onChange: (page, size) => {
      setCurrentPage(page);
      setPageSize(size);
    },
    onShowSizeChange: (current, size) => {
      setPageSize(size);
      setCurrentPage(1);
    },
  };

  return (
    <div style={{ padding: "20px" }}>
      <Row
        justify="space-between"
        align="middle"
        style={{ marginBottom: "24px" }}
      >
        <Title level={2} style={{ margin: 0 }}>
          Course Management
        </Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setIsCourseModalOpen(true)}
          style={{
            backgroundColor: "#006d75",
            borderColor: "#006d75",
          }}
        >
          Add Course
        </Button>
      </Row>

      {/* Search and Filter Section */}
      <Row gutter={[16, 16]} style={{ marginBottom: "20px" }}>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Input
            placeholder="Search courses..."
            prefix={<SearchOutlined />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            allowClear
          />
        </Col>
        <Col xs={24} sm={12} md={8} lg={6}>
          <Select
            placeholder="Filter by Category"
            style={{ width: "100%" }}
            value={selectedCategory}
            onChange={setSelectedCategory}
            allowClear
          >
            {categories?.map((category) => (
              <Option key={category._id} value={category._id}>
                {category.name}
              </Option>
            ))}
          </Select>
        </Col>
        <Col xs={24} sm={24} md={8} lg={12}>
          <div style={{ textAlign: "right", color: "#666" }}>
            Total: {filteredCourses.length} courses
          </div>
        </Col>
      </Row>

      {isLoading ? (
        <div style={{ textAlign: "center", padding: "50px" }}>
          <Spin size="large" />
        </div>
      ) : isError ? (
        <Empty description="Failed to load Courses" />
      ) : (
        <Table
          columns={columns}
          dataSource={filteredCourses}
          rowKey="_id"
          loading={isDeleting}
          pagination={paginationConfig}
          onChange={handleTableChange}
          scroll={{ x: "max-content" }}
          responsive
        />
      )}

      <CourseModal
        key={modalKey} // This forces the modal to re-render and clear cache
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
        }}
      />
    </div>
  );
};

export default AdminCourse;