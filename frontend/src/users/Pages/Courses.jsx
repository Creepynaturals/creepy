import React from "react";
import { Typography, Card, Row, Col, Button, Spin, message, Empty,Image } from "antd";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";
import {
  useAddToCartMutation,
  useGetUserCoursesQuery,
  useGetAllUserCoursesQuery,
} from "../../../../frontend/src/Slices/UserApi";
import Cart from "../../../../frontend/src/users/Pages/Cart";

const Course = (courseId) => {
  const { data, isLoading, error } = useGetUserCoursesQuery();
  const courses = data?.courses || [];
  const  userInfo  = useSelector((state)=>state.userAuth)
  console.log(userInfo,'info')

  

  const navigate = useNavigate();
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
    <>
      <Header />
      <div style={{ fontFamily: "Arial, sans-serif" }}>
        <div
          style={{
            backgroundColor: "#0B0B5C",
            height: "250px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: "20px",
          }}
        >
          <Typography.Text
            style={{
              color: "#FFC107",
              textTransform: "uppercase",
              fontSize: "18px",
              fontWeight: "bold",
              letterSpacing: "1px",
            }}
          >
            Our Courses
          </Typography.Text>

          <Typography.Title
            level={1}
            style={{
              color: "#fff",
              margin: "10px 0",
              fontSize: "36px",
              fontWeight: "bold",
            }}
          >
            Choose the right course for you.
          </Typography.Title>
        </div>

        <div style={{ padding: "40px", maxWidth: "1200px", margin: "auto" }}>
          {isLoading ? (
            <div style={{ textAlign: "center", padding: "50px" }}>
              <Spin size="large" />
            </div>
          ) : error ? (
            <Empty description="Failed to load Course" />
          ) : (
            <Row gutter={[24, 24]} justify="center">
              {courses.map((course) => (
                <Col xs={24} sm={12} md={8} lg={6} key={course._id}>
                  <Card
                    className="course-card"
                    cover={
                      <Image
                        className="course-card-img"
                        alt={course.course_title}
                        src={course.course_image}
                        style={{ height: "180px", objectFit: "cover" }}
                      />
                    }
                    style={{
                      borderRadius: "10px",
                      overflow: "hidden",
                      border: "1px solid #ddd",
                      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                    }}
                    bodyStyle={{
                      display: "flex",
                      flexDirection: "column",
                      flexGrow: 1,
                    }}
                  >
                    <div style={{ flexGrow: 1 }}>
                      <Typography.Title
                        level={5}
                        style={{ marginBottom: "5px" }}
                      >
                        {course.course_title}
                      </Typography.Title>

                      <Typography.Text
                        style={{ fontSize: "14px", color: "#888" }}
                      >
                        <strong>Category:</strong> {course.category?.name}
                      </Typography.Text>

                      {/* <Typography.Text
                        style={{
                          display: "block",
                          color: "#666",
                          marginTop: "5px",
                        }}
                      >
                        <strong>Description:</strong>{" "}
                        {course.course_description}
                      </Typography.Text> */}

                      <Typography.Text
                        style={{ display: "block", marginTop: "10px" }}
                      >
                        <strong>Price:</strong> ₹{course.price}
                      </Typography.Text>

                      <Typography.Text
                        style={{ display: "block", marginTop: "10px" }}
                      >
                        <strong>Duration:</strong> {course.course_duration} hrs
                      </Typography.Text>

                      <Typography.Text>
                        <strong>Lessons:</strong> {course.lessons?.length}
                      </Typography.Text>
                    </div>

                    <Button
                      type="primary"
                      style={{
                        marginTop: "15px",
                        backgroundColor: "#0B0B5C",
                        color: "white",
                        border: "none",
                        fontWeight: "bold",
                      }}
                      block
                      onClick={() => handleAddToCart(course)} // Pass the full course object
                    >
                      Add to Cart
                    </Button>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </div>
      </div>

      <CustomFooter />
    </>
  );
};

export default Course;
