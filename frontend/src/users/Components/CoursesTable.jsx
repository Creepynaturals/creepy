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
      title: "S.No",
      dataIndex: "serialNumber",
      align: "center",
      key: "serialNumber",
      width: 80,
      render: (text, record, index) => index + 1,
    },
    {
      title: "Image",
      dataIndex: "course_image",
      key: "course_image",
      align: "center",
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
      align: "center",

      render: (text) => <Text strong>{text || "Unnamed Course"}</Text>,
    },
    {
      title: "Description",
      dataIndex: "course_description",
      key: "course_description",
      align: "center",

      responsive: ["md", "lg"],
      width: 300,
      ellipsis: {
        showTitle: false,
      },
      render: (text) => (
        <span style={{ whiteSpace: "normal", wordWrap: "break-word" }}>
          {text}
        </span>
      ),
    },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
      align: "center",

      render: (price) => `₹${price}`,
    },
    {
      title: "Action",
      key: "action",
      align: "center",

      render: (text, record) => {
        const userInfo = JSON.parse(localStorage.getItem("userInfo")) || {};
        const isOfflineUser = userInfo?.user_type === "offline";

        const isPurchased = userCourses?.some(
          (course) => course._id === record._id
        );

        return (
          <Button
            type="primary"
            icon={<ShoppingCartOutlined />}
            disabled={isPurchased || isOfflineUser}
            loading={loadingStates[record._id] || false}
            style={
              !isPurchased && !isOfflineUser
                ? {
                    backgroundColor: "#006d75",
                    borderColor: "#003a8c",
                    color: "#ffffff",
                  }
                : {
                    backgroundColor: "transparent",
                    borderColor: "transparent",
                    color: "#999999",
                  }
            }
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
