import { useState, useEffect } from "react";
import { Typography, Row, Col, Card, Button, Spin, message, Empty } from "antd";
import { ShoppingCartOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import {
  useAddToCartMutation,
  useGetUserCoursesQuery,
  useGetAllUserCoursesQuery,
} from "../../../../frontend/src/Slices/UserApi";

const { Title, Text } = Typography;

const PopularCourses = () => {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGetUserCoursesQuery();
  const [addToCart] = useAddToCartMutation();
  const [isVisible, setIsVisible] = useState(false);
  const [visibleCourses, setVisibleCourses] = useState(6);

  const { data: user } = useGetAllUserCoursesQuery();
  const userCourses =
    user?.purchases?.flatMap((purchase) =>
      purchase.courses.map((course) => ({
        ...course.course,
        validUntil: course.validUntil,
      }))
    ) || [];

  useEffect(() => {
    const checkVisibility = () => {
      const section = document.getElementById("popular-courses-section");
      if (section) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.8) {
          setIsVisible(true);
        }
      }
    };
    
    // Check initially
    checkVisibility();
    
    // Add event listener
    window.addEventListener("scroll", checkVisibility);
    
    // Cleanup
    return () => window.removeEventListener("scroll", checkVisibility);
  }, []);

  const handleAddToCart = async (course) => {
    const storedUser = localStorage.getItem("userInfo");
    if (!storedUser) {
      message.warning("Login to view your cart");
      navigate("/login");
      return;
    }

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
      message.error(error?.data?.message);
    }
  };

  const handleShowMore = () => {
    setVisibleCourses(prev => Math.min(prev + 6, data?.courses?.length || 0));
  };

  const fadeInStyle = {
    opacity: isVisible ? 1 : 0,
    transition: "opacity 0.8s ease",
  };

  const slideUpStyle = {
    opacity: isVisible ? 1 : 0,
    transform: isVisible ? "translateY(0)" : "translateY(30px)",
    transition: "opacity 0.6s ease, transform 0.6s ease",
  };

  return (
    <section
      id="popular-courses-section"
      style={{
        padding: "50px 5%",
        textAlign: "center",
        background: "#F8FFFE",
      }}
    >
      <Title 
        level={2} 
        style={{
          ...fadeInStyle,
          transitionDelay: "0.2s"
        }}
      >
        Popular Courses
      </Title>
      <Text
        style={{
          display: "block",
          ...fadeInStyle,
          transitionDelay: "0.4s"
        }}
      >
        Explore a curated collection of top-rated courses.
      </Text>

      {isLoading ? (
        <Spin size="large" style={{ marginTop: "30px" }} />
      ) : isError ? (
        <Empty description="No Courses Found" />
      ) : (
        <>
          <Row justify="center" gutter={[24, 24]} style={{ marginTop: 30 }}>
            {data?.courses?.slice(0, visibleCourses).map((course, index) => (
              <Col 
                key={course._id} 
                xs={24} 
                sm={12} 
                md={8}
                style={{
                  ...slideUpStyle,
                  transitionDelay: `${0.2 + (index % 6) * 0.1}s`
                }}
              >
                <Card
                  className="card"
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
                    <Text strong style={{ fontSize: "18px", color: "#006d75" }}>
                      ₹{course.price}
                    </Text>

                    <Button
                      type="primary"
                      shape="circle"
                      icon={<ShoppingCartOutlined />}
                      style={{
                        backgroundColor: "#006d75",
                        transform: isVisible ? "scale(1)" : "scale(0)",
                        transition: "transform 0.4s ease",
                        transitionDelay: `${0.4 + (index % 6) * 0.1}s`
                      }}
                      size="large"
                      onClick={() => handleAddToCart(course)}
                    />
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
          
          {data?.courses?.length > visibleCourses && (
            <div 
              style={{
                marginTop: "40px",
                ...fadeInStyle,
                transitionDelay: "0.6s"
              }}
            >
              <a
                onClick={handleShowMore}
                style={{
                  color: "#006d75",
                  fontSize: "16px",
                  fontWeight: "500",
                  textDecoration: "none",
                  cursor: "pointer",
                  padding: "10px 20px",
                  border: "none",
                  borderBottom: "2px solid #006d75",
                  transition: "all 0.3s ease"
                }}
                onMouseEnter={(e) => {
                  e.target.style.opacity = "0.8";
                }}
                onMouseLeave={(e) => {
                  e.target.style.opacity = "1";
                }}
              >
                Show More
              </a>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default PopularCourses;