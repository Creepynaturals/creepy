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
  useGetOfflineCoursesQuery,
  useDeleteOfflineCourseMutation
} from "../../../../frontend/src/Slices/AdminApi";
import OfflineCourseModal from "../Components/OfflineCourseModal";
import EditOfflineCourse from "../Components/EditOfflineCourse";

const { Title } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

const AdminCourse = () => {
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [isOfflineCourseModal, setIsOfflineCourseModal] = useState(false)
  const [isLessonsModalOpen, setIsLessonsModalOpen] = useState(false);
  const [isOfflineLessonsModal, setIsOfflineLessonModal] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentCourse, setCurrentCourse] = useState(null);
  const [activeTab, setActiveTab] = useState("online");
  const [editOffline, setEditOffline] = useState(false)
  const [currentOffline, setCurrentOffline] = useState(null)

  // Key to force modal re-render and clear cache
  const [modalKey, setModalKey] = useState(0);
  const [offlineKey, setOfflineKey] = useState(0)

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
  const { data: offline } = useGetOfflineCoursesQuery();
  const courses = data?.courses || [];
  const offlineCourses = offline?.offlinecourses || [];

  const [deleteCourse, { isLoading: isDeleting }] = useDeleteCourseMutation();
  const [deleteOffline] = useDeleteOfflineCourseMutation();

  const { data: category } = useGetAllCategoriesQuery();
  const categories = category?.categories;

  const handleNext = () => {
    setIsCourseModalOpen(false);
    setIsLessonsModalOpen(true);
  };

  const handleNextOffline = () => {
    setIsOfflineCourseModal(false)
    setIsOfflineLessonModal(false)
  }

  const handleCloseCourse = () => {
    setIsCourseModalOpen(false);
    // Force modal re-render to clear cache
    setModalKey(prev => prev + 1);
  };

  const handleCloseOfflineCourse = () => {
    setIsOfflineCourseModal(false);
    // Force modal re-render to clear cache
    setOfflineKey(prev => prev + 1);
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

  const onOfflineCourseCreated = () => {
    message.success("Course created successfully");
    setIsOfflineLessonModal(false);
    // Force modal re-render to clear cache
    setOfflineKey(prev => prev + 1);
    refetch();
  }

  const handleEditCourse = (course) => {
    setCurrentCourse(course);
    setIsEditModalOpen(true);
  };

  const handleEditOffline = (id) => {
    setEditOffline(true)
    setCurrentOffline(id)
  }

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

  const filteredCourses = courses.filter((course) => {
    const matchesSearch = course.course_title
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory = !selectedCategory ||
      course.category?._id === selectedCategory ||
      course.category?.name === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory]);

  useEffect(() => {
    setCurrentPage(1);
    setSearchTerm("");
    setSelectedCategory(null);
  }, [activeTab]);

  const handleView = () => {
    navigate(`/admin/offline-course/${id}`)
  }

  const totalLessons = offlineCourses.reduce((sum, course) => {
    return sum + (course.syllabus?.length || 0);
  }, 0);

  const handleDeleteOffline = (id) => {
    Modal.confirm({
      title: "Are you sure you want to delete this course?",
      content: "This action cannot be undone.",
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      async onOk() {
        try {
          await deleteOffline(id).unwrap();
          message.success("Course deleted successfully");
          refetch();
        } catch (error) {
          message.error("Failed to delete course");
        }
      },
    });
  }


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

  const offlineColumns = [
    {
      title: "S.No",
      align: "center",
      width: 60,
      render: (_, __, index) => (currentPage - 1) * pageSize + index + 1,
    },
    {
      title: "Image",
      dataIndex: "course_image",
      align: "center",
      width: 100,
      render: (img) => (
        <Image
          src={img}
          alt="Course"
          style={{ width: 60, height: 40, objectFit: "cover", borderRadius: 4 }}
        />
      ),
    },
    {
      title: "Price",
      dataIndex: "price",
      align: "center",
      width: 100,
      render: (text) => <Tag color="green">₹{text}</Tag>,
    },
    {
      title: "Duration",
      dataIndex: "course_duration",
      align: "center",
      width: 120,
      render: (text) => (
        <Tag color="blue" icon={<ClockCircleOutlined />}>
          {text} mins
        </Tag>
      ),
    },
    {
      title: "Lessons",
      align: "center",
      width: 100,
      render: (_, record) => `${record.syllabus?.length || 0}`,
    },

    {
      title: "Actions",
      align: "center",
      width: 160,
      render: (_, record) => (
        <div style={{ display: "flex", justifyContent: "center", gap: 8 }}>
          <Button icon={<EyeOutlined onClick={() => navigate(`/admin/offline-course/${record._id}`)}
          />} size="small" />
          <Button icon={<EditOutlined />} onClick={() => handleEditOffline(record._id)}
            size="small" />
          <Button icon={<DeleteOutlined />} size="small" danger onClick={() => handleDeleteOffline(record._id)}
          />
        </div>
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
    <>
      <Row justify="end" style={{ marginBottom: "16px" }}>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setIsOfflineCourseModal(true)}
          size={screenSize === 'mobile' ? 'small' : 'middle'}
          style={{
            backgroundColor: "#006d75",
            borderColor: "#006d75",
            fontSize: screenSize === 'mobile' ? '12px' : '14px',
          }}
        >
          {screenSize === 'mobile' ? 'Add Course' : 'Add Offline Course'}
        </Button>
      </Row>

      {isLoading ? (
        <div style={{ textAlign: "center", padding: screenSize === 'mobile' ? "30px" : "50px" }}>
          <Spin size={screenSize === 'mobile' ? 'default' : 'large'} />
        </div>
      ) : isError ? (
        <Empty description="Failed to load Courses" />
      ) : (
        <div style={{ width: '100%', overflowX: 'auto' }}>
          <Table
            columns={offlineColumns}
            dataSource={offlineCourses}
            rowKey="_id"
            pagination={{
              current: currentPage,
              pageSize: pageSize,
              onChange: setCurrentPage,
            }}
            scroll={{ x: 800 }}
            style={{ margin: '0 auto', minWidth: 800 }}
          />
        </div>
      )}
    </>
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
              <LaptopOutlined style={{ marginRight: '5px' }} />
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
              <HomeOutlined style={{ marginRight: '5px' }} />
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

      <OfflineCourseModal
        offlinekey={offlineKey}
        isOfflineCourseModal={isOfflineCourseModal}
        onCloseOffline={handleCloseOfflineCourse}
        isOfflineLessons={isOfflineLessonsModal}
        onNext={handleNextOffline}
        onOfflineCourseCreated={onOfflineCourseCreated}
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

      <EditOfflineCourse
        visible={editOffline}
        onClose={() => setEditOffline(false)}
        courseId={currentOffline}
      />
    </div>
  );
};

export default AdminCourse;