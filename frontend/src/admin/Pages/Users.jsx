// Updated formatDate functions at the top of the file
const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};

const formatDateTime = (dateString) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleString("en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

import React, { useState, useEffect } from "react";
import {
  Table,
  Spin,
  Alert,
  Avatar,
  Button,
  Space,
  Modal,
  Image,
  Row,
  Col,
  Tabs,
  Rate,
  Input,
  message,
  Empty,
  Select,
  Card,
  Statistic,
} from "antd";
import {
  EyeOutlined,
  EditOutlined,
  StopOutlined,
  PlusOutlined,
  UserOutlined,
  CheckCircleOutlined,
  MessageOutlined,
  SearchOutlined,
  FilterOutlined,
} from "@ant-design/icons";
import {
  useGetAllUsersQuery,
  useManageUserMutation,
  useGetReviewsQuery,
  useReplyreviewMutation,
  useGetCompleteUsersQuery,
  useDownloadCertificateMutation,
} from "../../../../frontend/src/Slices/AdminApi";
import UserModal from "../../../../frontend/src/admin/Components/userModal";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import * as pdfjsLib from "pdfjs-dist";
import GrantAccessModal from "../../../../frontend/src/admin/Components/GrantAcessModal";
import UserStatusCards from "../../../../frontend/src/admin/Components/UserStatsCard";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.js";

const { TabPane } = Tabs;
const { Option } = Select;

const User = () => {
  const { data, isLoading, isError, refetch } = useGetAllUsersQuery();
  const { data: review } = useGetReviewsQuery();
  console.log(review, "review");
  const users = data?.users || [];
  const [manageUser] = useManageUserMutation();
  const [selectedReview, setSelectedReview] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isModalOpenAccess, setIsModalOpenAccess] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const [modalReview, setModalReview] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replyReview] = useReplyreviewMutation();
  const [downloadCertificate] = useDownloadCertificateMutation();
  const { data: completedUsers } = useGetCompleteUsersQuery();
  console.log(completedUsers, "users-completed");

  // Search and Filter States
  const [searchText, setSearchText] = useState("");
  const [filterUserType, setFilterUserType] = useState("all");

  // Enhanced Pagination States
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total, range) => 
      `Showing ${range[0]}-${range[1]} of ${total} items`,
    pageSizeOptions: ['5', '10', '20', '50', '100'],
  });

  const handleReviewModal = (record) => {
    setSelectedReview(record);
    setModalReview(true);
  };

  const handleReplySubmit = async () => {
    if (!replyText.trim()) {
      message.error("Reply cannot be empty!");
      return;
    }

    try {
      const response = await replyReview({
        reviewId: selectedReview._id,
        body: { adminReply: replyText },
      }).unwrap();

      console.log(response, "resp");

      message.success("Reply sent successfully!");
      setModalReview(false);
      setReplyText("");
    } catch (error) {
      message.error(error?.data?.message || "Failed to update user status");
    } finally {
      setModalReview(false);
    }
  };

  const handleView = (id) => {
    console.log("Viewing user:", id);
  };

  const handleAdd = () => {
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const handleBlock = async () => {
    if (selectedUser) {
      try {
        console.log(
          `${selectedUser.is_blocked ? "Unblocking" : "Blocking"} user:`,
          selectedUser._id
        );
        await manageUser(selectedUser._id).unwrap();
        refetch();
        message.success(
          `User ${
            selectedUser.is_blocked ? "unblocked" : "blocked"
          } successfully!`
        );
      } catch (error) {
        message.error(error?.data?.message || "Failed to update user status");
      } finally {
        setIsModalVisible(false);
      }
    }
  };

  const showBlockModal = (user) => {
    setSelectedUser(user);
    setIsModalVisible(true);
  };

  const handleGrantAccess = (user) => {
    setSelectedUser(user);
    setIsModalOpenAccess(true);
  };

  const handleCancelAcess = () => {
    setIsModalOpenAccess(false);
    setSelectedUser(null);
  };

  // Clear all filters and reset pagination
  const clearAllFilters = () => {
    setSearchText("");
    setFilterUserType("all");
    setPagination({
      ...pagination,
      current: 1,
    });
  };

  console.log(users, "user");

  const getBaseUsers = () => {
    switch (activeTab) {
      case "online":
        return users.filter((user) => user.user_type === "online");

      case "offline":
        return users.filter((user) => user.user_type === "offline");

      case "reviews":
        return (review?.review || []).map((review) => ({
          _id: review._id,
          username: review.user?.username || "Anonymous",
          email: review.user?.email || "N/A",
          mobile: review.user?.mobile || "N/A",
          user_type: "Reviewer",
          profileImage: review.user?.profileImage || null,
          rating: review.rating || "No Rating",
          reviewText: review.review || "No Review",
          createdAt: review.createdAt,
        }));

      case "completed":
        return (
          completedUsers?.map((user) => ({
            _id: user.user._id,
            status: user.status,
            username: user.user?.username || "Unknown",
            email: user.user?.email || "N/A",
            mobile: user.user?.mobile || "N/A",
            profileImage: user.user?.profileImage || null,
            courseTitle: user.course?.course_title || "No Course",
            courseId: user?.course?._id,
            completionDate: user.createdAt,
            createdAt: user.createdAt,
          })) || []
        );

      default:
        return users;
    }
  };

  const filteredUsers = () => {
    let filtered = getBaseUsers();

    // Apply search filter
    if (searchText.trim()) {
      const searchLower = searchText.toLowerCase();
      filtered = filtered.filter(
        (user) =>
          (user.username && user.username.toLowerCase().includes(searchLower)) ||
          (user.email && user.email.toLowerCase().includes(searchLower)) ||
          (user.mobile && user.mobile.toString().includes(searchText))
      );
    }

    // Apply user type filter (only for "all" tab)
    if (filterUserType !== "all" && activeTab === "all") {
      filtered = filtered.filter((user) => user.user_type === filterUserType);
    }

    return filtered;
  };

  // Update pagination total when filtered data changes
  useEffect(() => {
    const filteredData = filteredUsers();
    setPagination(prev => ({
      ...prev,
      total: filteredData.length,
    }));
  }, [users, searchText, filterUserType, activeTab, review, completedUsers]);

  // Reset pagination when tab changes
  useEffect(() => {
    setPagination(prev => ({
      ...prev,
      current: 1,
    }));
  }, [activeTab]);

  // Handle pagination change
  const handleTableChange = (paginationConfig) => {
    console.log('Pagination changed:', paginationConfig);
    setPagination({
      ...pagination,
      current: paginationConfig.current,
      pageSize: paginationConfig.pageSize,
    });
  };

  const [loading, setLoading] = useState(false);

  const generateCertificate = async (record) => {
    console.log(record, "record");
    setLoading(true);
    try {
      const templateUrl = "/Creepys certificate.pdf.pdf";
      const existingPdfBytes = await fetch(templateUrl).then((res) =>
        res.arrayBuffer()
      );
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      const pages = pdfDoc.getPages();
      const firstPage = pages[0];

      const font = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);

      firstPage.drawText(record.username, {
        x: 300,
        y: 307,
        size: 24,
        font,
        color: rgb(0, 0, 0),
      });
      firstPage.drawText(record.courseTitle, {
        x: 530,
        y: 268,
        size: 18,
        font,
        color: rgb(0, 0, 0),
      });
      firstPage.drawText(
        `${new Date(record.completionDate).toLocaleDateString("en-GB", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        })}`,
        { x: 100, y: 144, size: 14, font, color: rgb(0, 0, 0) }
      );

      const pdfBytes = await pdfDoc.save();
      const pdfBlob = new Blob([pdfBytes], { type: "application/pdf" });

      const reader = new FileReader();
      reader.readAsDataURL(pdfBlob);
      reader.onloadend = async () => {
        const base64Data = reader.result;

        try {
          if (!downloadCertificate) {
            console.error("Mutation function is undefined!");
            message.error("Failed to save certificate.");
            return;
          }

          const response = await downloadCertificate({
            userId: record._id,
            certificate: base64Data,
            courseId: record.courseId,
          }).unwrap();

          console.log(response, "Response from server");

          if (response) {
            message.success("Certificate saved successfully!");
          } else {
            message.error("Failed to save certificate");
          }
        } catch (error) {
          console.error("Upload error:", error);
          message.error(error?.data?.message);
        }
      };

      const link = document.createElement("a");
      link.href = URL.createObjectURL(pdfBlob);
      link.download = `${record.username}_Certificate.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error generating certificate:", error);
      message.error("Failed to generate certificate");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: "S.No",
      key: "serialNumber",
      align: "center",
      width: 80,
      render: (text, record, index) => {
        // Calculate the actual serial number based on pagination
        const { current, pageSize } = pagination;
        return (current - 1) * pageSize + index + 1;
      },
    },
    {
      title: "Profile",
      key: "profileImage",
      align: "center",
      width: 100,
      render: (_, record) => (
        <div style={{ display: "flex", justifyContent: "center" }}>
          {record.profileImage ? (
            <Image
              src={record.profileImage}
              style={{
                width: 50,
                height: 50,
                borderRadius: "50%",
                objectFit: "cover",
              }}
              preview={false}
            />
          ) : (
            <Avatar
              icon={<UserOutlined />}
              style={{
                width: 50,
                height: 50,
                fontSize: 24,
                backgroundColor: "#ccc",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            />
          )}
        </div>
      ),
    },
    {
      title: "Username",
      dataIndex: "username",
      key: "username",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      align: "center",
    },
    {
      title: "Phone",
      dataIndex: "mobile",
      key: "mobile",
      align: "center",
    },
    ...(activeTab === "reviews"
      ? [
          {
            title: "Rating",
            dataIndex: "rating",
            key: "rating",
            align: "center",
            width: 120,
            render: (rating) => <Rate disabled value={rating} />,
          },
          {
            title: "Review",
            dataIndex: "reviewText",
            key: "reviewText",
            width: 200,
            ellipsis: true,
          },
          {
            title: "Date",
            dataIndex: "createdAt",
            key: "createdAt",
            align: "center",
            width: 120,
            render: (date) => formatDate(date),
          },
          {
            title: "Actions",
            key: "actions",
            align: "center",
            render: (_, record) => (
              <Button
                icon={<MessageOutlined />}
                onClick={() => handleReviewModal(record)}
              >
                Reply
              </Button>
            ),
          },
        ]
      : activeTab === "completed"
      ? [
          {
            title: "Status",
            dataIndex: "status",
            key: "status",
            align: "center",
            width: 100,
            render: (status) => (
              <span style={{ color: status === "Completed" ? "green" : "red" }}>
                {status}
              </span>
            ),
          },
          {
            title: "Course Title",
            dataIndex: "courseTitle",
            key: "courseTitle",
            width: 180,
            ellipsis: true,
          },
          {
            title: "Completion Date",
            dataIndex: "completionDate",
            key: "completionDate",
            align: "center",
            width: 130,
            render: (date) => formatDate(date),
          },
          {
            title: "Actions",
            key: "actions",
            align: "center",
            render: (_, record) => (
              <Button 
                onClick={() => generateCertificate(record)}
                loading={loading}
              >
                Generate & Save Certificate
              </Button>
            ),
          },
        ]
      : [
          {
            title: "Register Type",
            dataIndex: "user_type",
            key: "user_type",
            align: "center",
          },
          {
            title: "Created At",
            dataIndex: "createdAt",
            key: "createdAt",
            align: "center",
            render: (date) => formatDate(date),
          },
          {
            title: "Actions",
            key: "actions",
            align: "center",
            render: (_, record) => (
              <Space>
                <Button
                  icon={
                    record.is_blocked ? (
                      <CheckCircleOutlined />
                    ) : (
                      <StopOutlined />
                    )
                  }
                  onClick={() => showBlockModal(record)}
                >
                  {record.is_blocked ? "Unblock" : "Block"}
                </Button>

                {record.user_type === "offline" && (
                  <Button
                    onClick={() => handleGrantAccess(record)}
                    icon={<CheckCircleOutlined />}
                  >
                    Grant Access
                  </Button>
                )}
              </Space>
            ),
          },
        ]),
  ];

  return (
    <div style={{ padding: "16px" }}>
      <Row gutter={[16, 16]} justify="center">
        <UserStatusCards />
      </Row>

      {/* Search and Filter Section */}
      <Row gutter={[16, 16]} align="middle" style={{ marginTop: 20, marginBottom: 16 }}>
        {/* Search Input */}
        <Col xs={24} sm={12} md={8} lg={6}>
          <Input
            placeholder="Search by username, email, phone..."
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            style={{ width: "100%" }}
          />
        </Col>

        {/* Filter Dropdown - Only for All Users tab */}
        {activeTab === "all" && (
          <Col xs={24} sm={12} md={4} lg={3}>
            <Select
              placeholder="Filter by type"
              value={filterUserType}
              onChange={setFilterUserType}
              style={{ width: "100%" }}
              suffixIcon={<FilterOutlined />}
            >
              <Option value="all">All Types</Option>
              <Option value="online">Online</Option>
              <Option value="offline">Offline</Option>
            </Select>
          </Col>
        )}

        {/* Clear Filters Button */}
        <Col xs={24} sm={12} md={4} lg={3}>
          <Button 
            onClick={clearAllFilters}
            style={{ width: "100%" }}
          >
            Clear Filters
          </Button>
        </Col>

        {/* Add User Button */}
        <Col xs={24} sm={12} md={activeTab === "all" ? 8 : 12} lg={activeTab === "all" ? 12 : 15}>
          <div style={{ display: "flex", justifyContent: "flex-end", width: "100%" }}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
              style={{
                backgroundColor: "#006d75",
                borderColor: "#006d75",
              }}
            >
              Add User
            </Button>
          </div>
        </Col>
      </Row>

      {/* Data Summary Card */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={24}>
          <Card size="small">
            <Row gutter={16}>
              <Col span={8}>
                <Statistic 
                  title="Total Records" 
                  value={pagination.total} 
                  style={{ textAlign: 'center' }}
                />
              </Col>
              <Col span={8}>
                <Statistic 
                  title="Current Page" 
                  value={`${pagination.current} of ${Math.ceil(pagination.total / pagination.pageSize)}`}
                  style={{ textAlign: 'center' }}
                />
              </Col>
              <Col span={8}>
                <Statistic 
                  title="Records per Page" 
                  value={pagination.pageSize}
                  style={{ textAlign: 'center' }}
                />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        style={{ marginTop: 16 }}
      >
        <TabPane tab="All Users" key="all" />
        <TabPane tab="Online" key="online" />
        <TabPane tab="Offline" key="offline" />
        <TabPane tab="Course Completed" key="completed" />
        <TabPane tab="Reviews" key="reviews" />
      </Tabs>

      <div style={{ marginTop: 16 }}>
        {isLoading ? (
          <Spin tip="Loading users..." />
        ) : isError ? (
          <Empty description="Failed to load Users" />
        ) : (
          <Table
            dataSource={filteredUsers()}
            columns={columns}
            rowKey="_id"
            pagination={{
              ...pagination,
              position: ['bottomCenter'],
              showLessItems: true,
            }}
            onChange={handleTableChange}
            scroll={{ x: true }}
          />
        )}
      </div>

      <Modal
        title={
          selectedUser?.is_blocked
            ? "Confirm Unblock User"
            : "Confirm Block User"
        }
        open={isModalVisible}
        onOk={handleBlock}
        onCancel={() => setIsModalVisible(false)}
        okText={selectedUser?.is_blocked ? "Yes, Unblock" : "Yes, Block"}
        cancelText="Cancel"
        okType={selectedUser?.is_blocked ? "danger" : "danger"}
        width={400}
      >
        <p>
          Are you sure you want to{" "}
          {selectedUser?.is_blocked ? "unblock" : "block"}{" "}
          <strong>{selectedUser?.username}</strong>?
        </p>
      </Modal>

      <GrantAccessModal
        open={isModalOpenAccess}
        onCancel={handleCancelAcess}
        user={selectedUser}
      />

      {isModalOpen && (
        <UserModal
          isModalOpen={isModalOpen}
          handleCancel={handleCancel}
          setIsModalOpen={setIsModalOpen}
          refetch={refetch}
        />
      )}
      {modalReview && (
        <Modal
          title="Reply to Review"
          visible={modalReview}
          onOk={handleReplySubmit}
          onCancel={() => setModalReview(false)}
          okText="Send Reply"
          okButtonProps={{
            style: {
              backgroundColor: "#006d75",
              borderColor: "#006d75",
            },
          }}
        >
          <p>
            <strong>User:</strong> {selectedReview?.username}
          </p>
          <p>
            <strong>Review:</strong> {selectedReview?.reviewText}
          </p>
          <Input.TextArea
            rows={4}
            placeholder="Type your reply here..."
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
          />
        </Modal>
      )}
    </div>
  );
};

export default User;