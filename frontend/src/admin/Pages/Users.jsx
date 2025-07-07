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

import React, { useState, useEffect, useMemo } from "react";
import dayjs from 'dayjs';
import moment from 'moment';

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
  Dropdown,
  Menu,
  DatePicker,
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
  CloseOutlined,
  ClearOutlined,
  DownOutlined,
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
const { RangePicker } = DatePicker;


async function loadImageBytes(url) {
  if (!url) {
    console.warn("loadImageBytes: URL is null or undefined.");
    return null;
  }
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status} from URL: ${url}`);
    }
    const buffer = await response.arrayBuffer();
    return buffer;
  } catch (error) {
    console.error(`Error fetching image from ${url}:`, error);
    return null;
  }
}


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
  const [dateRange, setDateRange] = useState(null);
  console.log(completedUsers, "users-completed");

  // Search and Filter States
  const [searchText, setSearchText] = useState("");
  const [filterUserType, setFilterUserType] = useState("all");

  // Separate pagination state for each tab to prevent data mismatch
  const [paginationStates, setPaginationStates] = useState({
    all: { current: 1, pageSize: 10 },
    online: { current: 1, pageSize: 10 },
    offline: { current: 1, pageSize: 10 },
    completed: { current: 1, pageSize: 10 },
    reviews: { current: 1, pageSize: 10 },
  });

  const [loading, setLoading] = useState(false);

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
          `User ${selectedUser.is_blocked ? "unblocked" : "blocked"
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

  // Clear all filters and reset pagination for current tab
  const clearAllFilters = () => {
    setSearchText("");
    setFilterUserType("all");
    setPaginationStates(prev => ({
      ...prev,
      [activeTab]: { ...prev[activeTab], current: 1 }
    }));
  };

  // Handle tab change - reset search and pagination for new tab
  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    setSearchText("");
    setFilterUserType("all");
    // Reset pagination to first page for the new tab
    setPaginationStates(prev => ({
      ...prev,
      [newTab]: { ...prev[newTab], current: 1 }
    }));
  };

  // Filter dropdown menu with clear option
  const filterMenu = (
    <Menu>
      <Menu.Item key="all" onClick={() => setFilterUserType("all")}>
        All Types
      </Menu.Item>
      <Menu.Item key="online" onClick={() => setFilterUserType("online")}>
        Online
      </Menu.Item>
      <Menu.Item key="offline" onClick={() => setFilterUserType("offline")}>
        Offline
      </Menu.Item>
    </Menu>
  );

  console.log(users, "user");

  // Memoized base users data for each tab
  const getBaseUsers = useMemo(() => {
    switch (activeTab) {
      case "online":
        return users.filter((user) => user.user_type === "online");

      case "offline":
        return users.filter((user) => user.user_type === "offline");

      case "reviews":
        return (review?.review || []).map((reviewItem, index) => ({
          _id: reviewItem._id || `review-${index}`,
          username: reviewItem.user?.username || "Anonymous",
          email: reviewItem.user?.email || "N/A",
          mobile: reviewItem.user?.mobile || "N/A",
          user_type: "Reviewer",
          profileImage: reviewItem.user?.profileImage || null,
          rating: reviewItem.rating || 0,
          reviewText: reviewItem.review || "No Review",
          createdAt: reviewItem.createdAt,
        }));

      case "completed":
        return (
          completedUsers?.map((completedUser, index) => ({
            _id: completedUser.user?._id || `completed-${index}`,
            status: completedUser.status,
            username: completedUser.user?.username || "Unknown",
            email: completedUser.user?.email || "N/A",
            mobile: completedUser.user?.mobile || "N/A",
            profileImage: completedUser.user?.profileImage || null,
            courseTitle: completedUser.course?.course_title || "No Course",
            courseId: completedUser?.course?._id,
            completionDate: completedUser.createdAt,
            createdAt: completedUser.createdAt,
          })) || []
        );

      default:
        return users;
    }
  }, [activeTab, users, review, completedUsers]);

  // Memoized filtered users
  const filteredUsers = useMemo(() => {
    let filtered = [...getBaseUsers]; // Create a copy to avoid mutation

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

    if (dateRange && dateRange.length === 2) {
      const [start, end] = dateRange;
      filtered = filtered.filter((user) => {
        const created = dayjs(user.createdAt);
        return created.isAfter(start.startOf('day')) && created.isBefore(end.endOf('day'));
      });
    }

    return filtered;
  }, [getBaseUsers, searchText, filterUserType, activeTab, dateRange]);

  // Get current pagination state for active tab
  const currentPagination = paginationStates[activeTab];

  // Handle pagination change for specific tab
  const handleTableChange = (paginationConfig) => {
    console.log('Pagination changed:', paginationConfig);
    setPaginationStates(prev => ({
      ...prev,
      [activeTab]: {
        current: paginationConfig.current,
        pageSize: paginationConfig.pageSize,
      }
    }));
  };



  const generateCertificate = async (record) => {
    console.log(record, "record");
    setLoading(true);
    try {
      const templateUrl = "/Creepys certificate.pdf (1).pdf";
      const existingPdfBytes = await fetch(templateUrl).then((res) =>
        res.arrayBuffer()
      );
      const pdfDoc = await PDFDocument.load(existingPdfBytes);
      const pages = pdfDoc.getPages();
      const firstPage = pages[0];

      const font = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);

      const profileImage = record?.profileImage
      console.log(profileImage, 'img')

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
      const profileImageUrl = record?.profileImage;
      console.log(profileImageUrl, 'Profile Image URL before processing');

      if (profileImageUrl) {
        const imageBytes = await loadImageBytes(profileImageUrl);
        console.log(imageBytes, 'imageBytes loaded');

        if (imageBytes) {
          let embeddedImage = null;
          try {
            const lowerCaseUrl = profileImageUrl.toLowerCase();
            if (lowerCaseUrl.endsWith('.png')) {
              embeddedImage = await pdfDoc.embedPng(imageBytes);
            } else if (lowerCaseUrl.endsWith('.jpg') || lowerCaseUrl.endsWith('.jpeg')) {
              embeddedImage = await pdfDoc.embedJpg(imageBytes);
            } else {
              console.warn(`Unsupported image format for ${profileImageUrl}.`);
            }

            if (embeddedImage) {
              // Get original image dimensions
              const imageWidth = embeddedImage.width;     
              const imageHeight = embeddedImage.height;

              // --- REFINED COORDINATES FOR THE TOP-RIGHT IMAGE BOX ---
              // Based on image_827d3f.png:
              // The box seems to start around x=695, y=695 (bottom-left of the box)
              // And appears to be roughly 100x100 points
              const boxX = 684;   // Estimated left edge based on image 80a820.png and 818ce4.jpg
              const boxY = 348;   // Estimated bottom edge based on image 80a786.png and 818ce4.jpg
              const boxWidth = 82; // From image_80a820.png
              const boxHeight = 90; // Estimated bottom edge of the image box


              // Calculate scale to fit within the box while maintaining aspect ratio
              const aspectRatio = imageWidth / imageHeight;
              let drawWidth = boxWidth;
              let drawHeight = boxHeight;

              // Adjust dimensions to fit while maintaining aspect ratio
              if (imageWidth / boxWidth > imageHeight / boxHeight) {
                // Image is wider relative to the box, scale by width
                drawHeight = boxWidth / aspectRatio;
              } else {
                // Image is taller relative to the box, scale by height
                drawWidth = boxHeight * aspectRatio;
              }

              // Center the image within the box
              const centerX = boxX + (boxWidth / 2);
              const centerY = boxY + (boxHeight / 2);

              const finalX = centerX - (drawWidth / 2);
              const finalY = centerY - (drawHeight / 2);

              firstPage.drawImage(embeddedImage, {
                x: finalX,
                y: finalY,
                width: drawWidth,
                height: drawHeight,
              });
              console.log('Image drawn successfully at:', { x: finalX, y: finalY, width: drawWidth, height: drawHeight });
            } else {
              console.error("embeddedImage is null after embedding attempt, cannot draw image.");
            }
          } catch (error) {
            console.error("Error during image embedding or drawing:", error);
            message.error("Failed to add profile image to certificate due to internal image processing error.");
          }
        } else {
          console.warn("Image bytes are null, cannot embed or draw image.");
          message.warning("Profile image data could not be processed for certificate.");
        }
      } else {
        console.warn("No profile image URL found in record for certificate.");
      }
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
        // Calculate the actual serial number based on current tab's pagination
        const { current, pageSize } = currentPagination;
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
          width: 150,
          render: (rating) => (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Rate
                disabled
                value={rating}
                style={{ fontSize: 14 }}
              />
              <span style={{ fontSize: 12, marginTop: 4 }}>{rating} stars</span>
            </div>
          ),
        },
        {
          title: "Review",
          dataIndex: "reviewText",
          key: "reviewText",
          width: 300,
          render: (text) => (
            <div style={{
              maxHeight: 100,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical'
            }}>
              {text || "No review text"}
            </div>
          ),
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
          width: 120,
          render: (_, record) => (
            <Button
              type="primary"
              size="small"
              icon={<MessageOutlined />}
              onClick={() => handleReviewModal(record)}
              style={{
                backgroundColor: "#006d75",
                borderColor: "#006d75",
              }}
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

  const filterUsersByDate = (start, end) => {
    const filtered = users.filter(user => {
      const created = dayjs(user.createdAt);
      return created.isAfter(start) && created.isBefore(end);
    });

    setUsers(filtered);
  };


  const handleDateChange = (dates) => {
    setDateRange(dates);
  };


  return (
    <div style={{ padding: "16px" }}>
      <Row gutter={[16, 16]} justify="center">
        <UserStatusCards />
      </Row>

      {/* Search and Filter Section */}
      <Row
        gutter={[16, 16]}
        align="middle"
        justify="space-between"
        style={{ marginTop: 20, marginBottom: 16, flexWrap: "wrap" }}
      >
        {/* Search Input */}
        <Col xs={24} sm={12} md={6} lg={5}>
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
          <Col xs={24} sm={8} md={4} lg={3}>
            <Dropdown overlay={filterMenu} trigger={['click']}>
              <Button style={{ width: "100%", position: 'relative' }}>
                <FilterOutlined />
                {filterUserType === "all" ? "All Types" : filterUserType === "online" ? "Online" : "Offline"}
                <DownOutlined />
                {filterUserType !== "all" && (
                  <span
                    style={{
                      position: 'absolute',
                      right: 24,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      cursor: 'pointer',
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setFilterUserType("all");
                    }}
                  >
                    <CloseOutlined style={{ fontSize: 12 }} />
                  </span>
                )}
              </Button>
            </Dropdown>
          </Col>
        )}

        {/* Additional Search Input */}
        <Col xs={24} sm={12} md={6} lg={5}>
          <RangePicker
            allowClear
            value={dateRange}
            onChange={handleDateChange}
            disabledDate={(current) => {
              return current && current > moment().endOf('day');
            }}
          />
        </Col>

        {/* Spacer to push Add User to the end */}
        <Col flex="auto" />

        {/* Add User Button */}
        <Col>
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
        </Col>
      </Row>


      <Tabs
        activeKey={activeTab}
        onChange={handleTabChange}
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
            key={activeTab} // Force re-render when tab changes
            dataSource={filteredUsers}
            columns={columns}
            rowKey={(record, index) => `${activeTab}-${record._id || index}`} // Unique key per tab
            pagination={{
              current: currentPagination.current,
              pageSize: currentPagination.pageSize,
              total: filteredUsers.length,
              position: ['bottomRight'],
              showLessItems: true,
              showSizeChanger: true,
              pageSizeOptions: ['5', '10', '20', '50', '100'],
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