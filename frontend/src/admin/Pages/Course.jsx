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
  Tabs,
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
  HomeOutlined,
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
const { TabPane } = Tabs;

const AdminCourse = () => {
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [isLessonsModalOpen, setIsLessonsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentCourse, setCurrentCourse] = useState(null);
  const [activeTab, setActiveTab] = useState("online");
  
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

  // Reset filters and pagination when tab changes
  useEffect(() => {
    setCurrentPage(1);
    setSearchTerm("");
    setSelectedCategory(null);
  }, [activeTab]);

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
    showTotal: (total, range) => 
      screenSize === 'mobile' 
        ? `${range[0]}-${range[1]}/${total}`
        : `${range[0]}-${range[1]} of ${total} courses`,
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

  const renderOnlineCoursesTab = () => (
    <div>
      {/* Add Course Button for Online Tab */}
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
          {screenSize === 'mobile' ? 'Add Course' : 'Add Online Course'}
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
    </div>
  );

  const renderOfflineCoursesTab = () => (
    <div style={{ 
      textAlign: "center", 
      padding: screenSize === 'mobile' ? "30px 10px" : "50px",
      minHeight: screenSize === 'mobile' ? '300px' : '400px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <Empty 
        description={
          <span style={{ fontSize: screenSize === 'mobile' ? '14px' : '16px' }}>
            No offline courses available
          </span>
        }
        image={Empty.PRESENTED_IMAGE_SIMPLE}
        imageStyle={{
          height: screenSize === 'mobile' ? 80 : 100,
        }}
      >
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            // You can create a separate modal for offline courses or use the same one
            // For now, using the same modal
            setIsCourseModalOpen(true);
          }}
          size={screenSize === 'mobile' ? 'small' : 'middle'}
          style={{
            backgroundColor: "#006d75",
            borderColor: "#006d75",
            fontSize: screenSize === 'mobile' ? '12px' : '14px',
          }}
        >
          {screenSize === 'mobile' ? 'Add Course' : 'Add Offline Course'}
        </Button>
      </Empty>
    </div>
  );

  return (
    <div style={{ 
      padding: screenSize === 'mobile' ? "10px" : "20px",
      maxWidth: '100%',
      overflow: 'hidden'
    }}>
      {/* Page Title
      <Row justify="center" style={{ marginBottom: screenSize === 'mobile' ? "16px" : "24px" }}>
        <Title 
          level={screenSize === 'mobile' ? 3 : 2} 
          style={{ 
            margin: 0,
            textAlign: 'center',
            fontSize: screenSize === 'mobile' ? '20px' : undefined
          }}
        >
          Course Management
        </Title>
      </Row> */}

      {/* Tabs */}
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        type="card"
        size={screenSize === 'mobile' ? 'small' : 'large'}
        style={{ marginBottom: screenSize === 'mobile' ? "12px" : "20px" }}
        tabBarStyle={{
          marginBottom: screenSize === 'mobile' ? '8px' : '16px'
        }}
        centered={screenSize === 'mobile'}
      >
        <TabPane
          tab={
            <span style={{ fontSize: screenSize === 'mobile' ? '12px' : '14px' }}>
              <LaptopOutlined style={{marginRight:'5px'}}/>
              {screenSize === 'mobile' ? 'Online' : 'Online Courses'}
            </span>
          }
          key="online"
        >
          {renderOnlineCoursesTab()}
        </TabPane>
        <TabPane
          tab={
            <span style={{ fontSize: screenSize === 'mobile' ? '12px' : '14px' }}>
              <HomeOutlined style={{marginRight:'5px'}}/>
              {screenSize === 'mobile' ? 'Offline' : 'Offline Courses'}
            </span>
          }
          key="offline"
        >
          {renderOfflineCoursesTab()} 
        </TabPane>
      </Tabs>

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