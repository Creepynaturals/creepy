import { useState, useEffect } from "react";
import { Typography, Row, Col, Card, Button, Spin, message, Empty } from "antd";
import { ShoppingCartOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
// import { useGetAllCoursesQuery } from "../../Slices/AdminApi";
import {
  useAddToCartMutation,
  useGetUserCoursesQuery,
  useGetAllUserCoursesQuery,
} from "../../../../frontend/src/Slices/UserApi";
import Cart from "../../../../frontend/src/users/Pages/Cart";

const { Title, Text } = Typography;

const PopularCourses = (courseId) => {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetUserCoursesQuery();
  const [addToCart] = useAddToCartMutation();

  const { data: user } = useGetAllUserCoursesQuery();
  const userCourses =
    user?.purchases?.flatMap((purchase) =>
      purchase.courses.map((course) => ({
        ...course.course,
        validUntil: course.validUntil,
      }))
    ) || [];

  const handleAddToCart = async (course) => {
    const storedUser = localStorage.getItem("userInfo");
    if (!storedUser) {
      message.warning("Login to view your cart");
      navigate("/login");
      return;
    }

    // Check if the course is already purchased
    const isAlreadyPurchased = userCourses.some(
      (purchasedCourse) => purchasedCourse._id === course._id
    );

    if (isAlreadyPurchased) {
      message.warning(`${course.course_title} is already purchased.`);
      return;
    }

    try {
      await addToCart({ courseId: course._id }).unwrap();
      message.success(`${course.course_title} added to cart!`);
      navigate("/cart");
    } catch (error) {
      message.error("Failed to add to cart");
    }
  };

  return (
    <section
      style={{
        padding: "50px 5%",
        textAlign: "center",
        background: "#F9F8FF",
      }}
    >
      <Title level={2}>Popular Courses</Title>
      <Text>Explore a curated collection of top-rated courses.</Text>

      {isLoading ? (
        <Spin size="large" style={{ marginTop: "30px" }} />
      ) : isError ? (
        <Empty description="No Courses Found" />
      ) : (
        <Row justify="center" gutter={[24, 24]} style={{ marginTop: 30 }}>
          {data?.courses?.map((course) => (
            <Col key={course._id} xs={24} sm={12} md={8}>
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
                    alt={course.course_title || "Course"}
                    src={course.course_image}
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
                  {course.course_title || "Untitled Course"}
                </Title>

                <Text
                  style={{ display: "block", color: "#666", fontSize: "14px" }}
                >
                  {course.lessons.length} Lessons • {course.course_duration}{" "}
                  mins
                </Text>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: "15px",
                  }}
                >
                  <Text strong style={{ fontSize: "18px", color: "#0c0847" }}>
                    ₹{course.price}
                  </Text>

                  <Button
                    type="primary"
                    shape="circle"
                    icon={<ShoppingCartOutlined />}
                    style={{backgroundColor: "#0c0847"}}
                    size="large"
                    onClick={() => handleAddToCart(course)} // Redirects if not logged in
                  />
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </section>
  );
};

export default PopularCourses;
