import { Typography, Row, Col, Card, Button } from "antd";
import { ShoppingCartOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;

const courses = [
  {
    name: "Skincare",
    lessons: 15,
    duration: "4h 0m",
    level: "Beginner",
    price: "₹560",
    img: "/assets/course1.png",
  },
  {
    name: "Hair Care",
    lessons: 18,
    duration: "5h 30m",
    level: "Intermediate",
    price: "₹750",
    img: "/assets/course2.png",
  },
  {
    name: "Soap Making",
    lessons: 12,
    duration: "3h 45m",
    level: "Beginner",
    price: "₹450",
    img: "/assets/course3.png",
  },
];

const PopularCourses = () => {
  const navigate = useNavigate();
  return (
    <section
      style={{
        padding: "50px 5%",
        textAlign: "center",
        background: "#F9F8FF",
      }}
    >
      <Title level={2}>Popular Courses</Title>
      <Text>A curated collection of amazing courses.</Text>

      <Row justify="center" gutter={[24, 24]} style={{ marginTop: 30 }}>
        {courses.map((course, index) => (
          <Col key={index} xs={24} sm={12} md={8}>
            <Card
              hoverable
              style={{
                width: "100%",
                borderRadius: "12px",
                overflow: "hidden",
                boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
              }}
              cover={
                <img
                  alt={course.name}
                  src={course.img}
                  style={{
                    height: "200px",
                    objectFit: "cover",
                    borderTopLeftRadius: "12px",
                    borderTopRightRadius: "12px",
                  }}
                />
              }
            >
              <Title level={4} style={{ marginBottom: "10px" }}>
                {course.name} Course
              </Title>

              <Text
                style={{ display: "block", color: "#666", fontSize: "14px" }}
              >
                {course.lessons} Lessons • {course.duration} • {course.level}
              </Text>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: "15px",
                }}
              >
                <Text strong style={{ fontSize: "18px", color: "#1890ff" }}>
                  {course.price}
                </Text>

                <Button
                  type="primary"
                  shape="circle"
                  icon={<ShoppingCartOutlined />}
                  size="large"
                />
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginTop: "60px",
        }}
      >
        <Button
          type="default"
          style={{
            padding: "40px 30px", // Bigger size
            fontSize: "20px", // Larger text
            fontWeight: "bold",
            border: "2px solid #03071E", // Dark border
            borderRadius: "6px", // Slightly curved edges
            background: "transparent",
            color: "#03071E",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            transition: "all 0.3s ease-in-out",
            textTransform: "uppercase", // Bold look
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#0C0847"; // Your requested hover color
            e.currentTarget.style.color = "#FFF"; // White text
            e.currentTarget.style.border = "2px solid #0C0847"; // Border matches background
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "#03071E";
            e.currentTarget.style.border = "2px solid #03071E";
          }}
          onClick={() => navigate("/courses")}
        >
          Explore All Courses
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M7 17L17 7M17 7H7M17 7V17"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Button>
      </div>
    </section>
  );
};

export default PopularCourses;
