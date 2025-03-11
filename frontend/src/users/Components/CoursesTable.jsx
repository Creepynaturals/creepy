import { Table, Button, Typography, Image } from "antd";
import { ShoppingCartOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

const CoursesTable = ({
  courses,
  loadingStates,
  handleAddToCart,
  userCourses,
}) => {
  const columns = [
    {
      title: "Image",
      dataIndex: "course_image",
      key: "course_image",
      render: (text, record) => (
        <Image
          src={record.course_image}
          alt={record.course_title}
          width={80}
          height={50}
          style={{ objectFit: "cover", borderRadius: "4px" }}
        />
      ),
      responsive: ["xs", "sm", "md", "lg"],
    },
    {
      title: "Title",
      dataIndex: "course_title",
      key: "course_title",
      render: (text) => <Text strong>{text || "Unnamed Course"}</Text>,
    },
    {
      title: "Description",
      dataIndex: "course_description",
      key: "course_description",
      responsive: ["md", "lg"],
    },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
      render: (price) => `₹${price}`,
    },
    {
      title: "Action",
      key: "action",
      render: (text, record) => {
        // Retrieve user info from localStorage
        const userInfo = JSON.parse(localStorage.getItem("userInfo")) || {};
        const isOfflineUser = userInfo?.user_type === "offline"; // Check user_type

        // Check if the user has already purchased the course
        const isPurchased = userCourses?.some(
          (course) => course._id === record._id
        );

        return (
          <Button
            type="primary"
            icon={<ShoppingCartOutlined />}
            disabled={isPurchased || isOfflineUser} // Disable if purchased or offline
            loading={loadingStates[record._id] || false}
            onClick={() => handleAddToCart(record._id)}
          >
            {isOfflineUser
              ? "Not Allowed"
              : isPurchased
              ? "Purchased"
              : "Add to Cart"}
          </Button>
        );
      },
    },
  ];

  return (
    <div>
      <Title level={2}>Available Courses</Title>
      <Table
        dataSource={courses}
        columns={columns}
        rowKey="_id"
        pagination={{ pageSize: 5 }}
        bordered
        scroll={{ x: "max-content" }}
      />
    </div>
  );
};

export default CoursesTable;
