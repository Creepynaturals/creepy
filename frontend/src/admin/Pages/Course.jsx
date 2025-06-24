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
  Card,
  Drawer,
} from "antd";
import {
  PlusOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  DollarOutlined,
  ClockCircleOutlined,
  SearchOutlined,
  LaptopOutlined,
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
  const [screenSize, setScreenSize] = useState('desktop');
  const [filtersVisible, setFiltersVisible] = useState(false);

  const navigate = useNavigate();

  // Screen size detection
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 576) {
        setScreenSize('mobile');
      } else if (width < 768) {
        setScreenSize('tablet');
      } else if (width < 992) {
        setScreenSize('laptop');
      } else {
        setScreenSize('desktop');
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const { data, isLoading, isError, refetch } = useGetAllCoursesQuery();
  
  // Sort courses by creation date (most recent first) - Fixed to avoid mutation
  const sortedCourses = React.useMemo(() => {
    if (!data?.courses) return [];
    
    return [...data.courses].sort((a, b) => {
      // Try different common field names for creation date
      const dateA = new Date(a.createdAt || a.created_at || a.date_created || a._id);
      const dateB = new Date(b.createdAt || b.created_at || b.date_created || b._id);
      
      // If dates are invalid, fall back to ObjectId comparison
      if (isNaN(dateA.getTime()) || isNaN(dateB.getTime())) {
        return b._id.localeCompare(a._id);
      }
      
      return dateB - dateA; // Descending order (recent first)
    });
  }, [data?.courses]);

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

  // Update filteredCourses to use sortedCourses
  const filteredCourses = React.useMemo(() => {
    return sortedCourses.filter((course) => {
      const matchesSearch = course.course_title
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());

      const matchesCategory = !selectedCategory ||
        course.category?._id === selectedCategory ||
        course.category?.name === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [sortedCourses, searchTerm, selectedCategory]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory]);

  const columns = [
    {
      title: "S.No",
      key: "serialNumber",
      align: "center",
      width: screenSize === 'mobile' ? 60 : 80,
      render: (text, record, index) =>
        (currentPage - 1) * pageSize + index + 1,
      responsive: ['xs', 'sm', 'md', 'lg', 'xl'],
    },
    {
      title: "Image",
      dataIndex: "course_image",
      key: "course_image",
      align: "center",
      width: screenSize === 'mobile' ? 80 : 100,
      render: (text) => (
        <Image
          src={text}
          alt="Course"
          style={{
            width: screenSize === 'mobile' ? "40px" : "60px",
            height: screenSize === 'mobile' ? "30px" : "40px",
            objectFit: "cover",
            borderRadius: "4px"
          }}
          fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
        />
      ),
      responsive: screenSize === 'mobile' ? [] : ['sm', 'md', 'lg', 'xl'],
    },
    {
      title: "Course Name",
      dataIndex: "course_title",
      key: "course_title",
      align: screenSize === 'mobile' ? "left" : "left",
      ellipsis: true,
      render: (text) => (
        <div style={{
          maxWidth: screenSize === 'mobile' ? '120px' : '200px',
          wordBreak: 'break-word',
          fontSize: screenSize === 'mobile' ? '12px' : '14px'
        }}>
          {text && text !== '"estytryt"'
            ? text.replace(/"/g, "")
            : "No title available"}
        </div>
      ),
    },
    {
      title: "Duration",
      dataIndex: "course_duration",
      key: "course_duration",
      align: "center",
      width: screenSize === 'mobile' ? 80 : 120,
      render: (text) => (
        <Tag
          color="blue"
          icon={<ClockCircleOutlined />}
          style={{ fontSize: screenSize === 'mobile' ? '10px' : '12px' }}
        >
          {screenSize === 'mobile' ? `${text}m` : `${text} mins`}
        </Tag>
      ),
      responsive: screenSize === 'mobile' ? [] : ['sm', 'md', 'lg', 'xl'],
    },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
      align: "center",
      width: screenSize === 'mobile' ? 80 : 100,
      render: (text) => (
        <Tag
          color="green"
          style={{ fontSize: screenSize === 'mobile' ? '10px' : '12px' }}
        >
          ₹{text}
        </Tag>
      ),
    },
    {
      title: "Lessons",
      dataIndex: "lessons",
      key: "lessons",
      align: "center",
      width: screenSize === 'mobile' ? 70 : 100,
      render: (lessons) => (
        <span style={{ fontSize: screenSize === 'mobile' ? '11px' : '13px' }}>
          {lessons?.length || 0}
          {screenSize === 'mobile' ? '' : ` ${lessons?.length === 1 ? "lesson" : "lessons"}`}
        </span>
      ),
      responsive: screenSize === 'mobile' ? [] : ['sm', 'md', 'lg', 'xl'],
    },
    {
      title: "Actions",
      key: "actions",
      align: "center",
      width: screenSize === 'mobile' ? 100 : 150,
      fixed: screenSize === 'mobile' ? 'right' : false,
      render: (_, record) => (
        <Space size={screenSize === 'mobile' ? 4 : 8}>
          <Button
            icon={<EyeOutlined />}
            size={screenSize === 'mobile' ? 'small' : 'middle'}
            onClick={() => navigate(`/admin/course/${record._id}`)}
            title="View Course"
          />
          <Button
            icon={<EditOutlined />}
            size={screenSize === 'mobile' ? 'small' : 'middle'}
            onClick={() => handleEditCourse(record)}
            title="Edit Course"
          />
          <Button
            icon={<DeleteOutlined />}
            size={screenSize === 'mobile' ? 'small' : 'middle'}
            danger
            onClick={() => handleDeleteCourse(record._id)}
            title="Delete Course"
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
    showSizeChanger: screenSize !== 'mobile',
    showQuickJumper: screenSize === 'desktop',
    pageSizeOptions: ['10', '20', '50', '100'],
    size: screenSize === 'mobile' ? 'small' : 'default',
    simple: screenSize === 'mobile',
    onChange: (page, size) => {
      setCurrentPage(page);
      setPageSize(size);
    },
    onShowSizeChange: (current, size) => {
      setPageSize(size);
      setCurrentPage(1);
    },
  };

  const renderSearchFilters = () => (
    <Row gutter={[12, 12]} style={{ marginBottom: "20px" }}>
      <Col xs={24} sm={12} md={10} lg={8} xl={6}>
        <Input
          placeholder="Search courses..."
          prefix={<SearchOutlined />}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          allowClear
          size={screenSize === 'mobile' ? 'small' : 'middle'}
        />
      </Col>
      <Col xs={24} sm={12} md={10} lg={8} xl={6}>
        <Select
          placeholder="Filter by Category"
          style={{ width: "100%" }}
          value={selectedCategory}
          onChange={setSelectedCategory}
          allowClear
          size={screenSize === 'mobile' ? 'small' : 'middle'}
        >
          {categories?.map((category) => (
            <Option key={category._id} value={category._id}>
              {category.name}
            </Option>
          ))}
        </Select>
      </Col>
      <Col xs={24} sm={24} md={4} lg={8} xl={12}>
        <div style={{
          textAlign: screenSize === 'mobile' ? "center" : "right",
          color: "#666",
          fontSize: screenSize === 'mobile' ? '12px' : '14px',
          marginTop: screenSize === 'mobile' ? '5px' : '0'
        }}>
          Total: {filteredCourses.length} courses
        </div>
      </Col>
    </Row>
  );

  return (
    <div style={{
      padding: screenSize === 'mobile' ? "10px" : "20px",
      maxWidth: '100%',
      overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{ marginBottom: screenSize === 'mobile' ? "12px" : "20px" }}>
        <Title level={screenSize === 'mobile' ? 4 : 3} style={{ margin: 0, marginBottom: '16px' }}>
          <LaptopOutlined style={{ marginRight: '8px', color: '#006d75' }} />
          Online Courses
        </Title>
      </div>

      {/* Add Course Button */}
      <Row justify="end" style={{ marginBottom: "16px" }}>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setIsCourseModalOpen(true)}
          size={screenSize === 'mobile' ? 'small' : 'middle'}
          style={{
            backgroundColor: "#006d75",
            borderColor: "#006d75",
            fontSize: screenSize === 'mobile' ? '12px' : '14px',
          }}
        >
          {screenSize === 'mobile' ? 'Add Course' : 'Add New Course'}
        </Button>
      </Row>

      {/* Search and Filter Section */}
      {screenSize === 'mobile' ? (
        <>
          <Row justify="space-between" align="middle" style={{ marginBottom: "12px" }}>
            <Col>
              <Button
                type="default"
                size="small"
                onClick={() => setFiltersVisible(true)}
                icon={<SearchOutlined />}
              >
                Filters
              </Button>
            </Col>
            <Col>
              <span style={{ fontSize: '12px', color: '#666' }}>
                Total: {filteredCourses.length}
              </span>
            </Col>
          </Row>
          <Drawer
            title="Search & Filters"
            placement="bottom"
            onClose={() => setFiltersVisible(false)}
            open={filtersVisible}
            height="auto"
          >
            {renderSearchFilters()}
          </Drawer>
        </>
      ) : (
        renderSearchFilters()
      )}

      {/* Table */}
      {isLoading ? (
        <div style={{ textAlign: "center", padding: screenSize === 'mobile' ? "30px" : "50px" }}>
          <Spin size={screenSize === 'mobile' ? 'default' : 'large'} />
        </div>
      ) : isError ? (
        <Empty description="Failed to load Courses" />
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <Table
            columns={columns}
            dataSource={filteredCourses}
            rowKey="_id"
            loading={isDeleting}
            pagination={paginationConfig}
            onChange={handleTableChange}
            scroll={{
              x: screenSize === 'mobile' ? 800 : 'max-content',
              y: screenSize === 'mobile' ? 400 : undefined
            }}
            size={screenSize === 'mobile' ? 'small' : 'middle'}
            rowClassName={(record, index) =>
              screenSize === 'mobile' && index % 2 === 1 ? 'mobile-row-alternate' : ''
            }
          />
        </div>
      )}

      {/* Modals */}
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