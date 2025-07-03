import React, { useState, useEffect } from "react";
import {
  Typography,
  Card,
  Row,
  Col,
  Button,
  Spin,
  message,
  Empty,
  Image,
  Select,
  Input,
  Space,
} from "antd";
import {
  SearchOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  ShoppingCartOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";
import {
  useAddToCartMutation,
  useGetUserCoursesQuery,
  useGetAllUserCoursesQuery,
  useGetAllUserCategoryQuery,
} from "../../../../frontend/src/Slices/UserApi";
import { motion } from "framer-motion";

const { Option } = Select;

const Course = (courseId) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const { data, isLoading, error } = useGetUserCoursesQuery();
  const courses = data?.courses || [];
  const userInfo = useSelector((state) => state.userAuth);
  const { data: categoriesData } = useGetAllUserCategoryQuery();

  const parentCategories =
    categoriesData?.categories?.filter((cat) => cat.parentCategory === null) ||
    [];

  useEffect(() => {
    setIsLoaded(true);
    const handleBeforeUnload = () => {
      setIsLoaded(false);
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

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

  const handleViewCourseDetails = (courseId) => {
    navigate(`/course-details/${courseId}`);
  };

  const headerVariants = {
    hidden: { opacity: 0, y: -50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: "easeOut",
      },
    },
  };

  const titleVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        delay: 0.3,
        ease: "easeOut",
      },
    },
  };

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const cardVariants = {
    hidden: {
      opacity: 0,
      y: 50,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: "easeOut",
      },
    },
  };

  const filteredCourses = courses.filter((course) => {
    const matchesSearch = course.course_title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory =
      !selectedCategory || course.category?._id === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <>
      <Header />
      <div style={{ fontFamily: "Arial, sans-serif" }}>
        <motion.div
          initial="hidden"
          animate="visible"
          variants={headerVariants}
          style={{
            backgroundColor: "#006d75",
            height: "250px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: "20px",
          }}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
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
          </motion.div>

          <motion.div variants={titleVariants}>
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
          </motion.div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              borderRadius: "30px",
              overflow: "hidden",
              background: "white",
              position: "relative",
              width: "100%",
              maxWidth: "350px",
            }}
          >
            <Input
              placeholder="Search Courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                border: "none",
                flex: 1,
                padding: "10px 15px",
                fontSize: "16px",
                outline: "none",
                paddingRight: "35px",
              }}
            />

            {searchTerm && (
              <CloseCircleOutlined
                onClick={() => setSearchTerm("")}
                style={{
                  position: "absolute",
                  right: "50px",
                  fontSize: "18px",
                  color: "#006d75",
                  cursor: "pointer",
                }}
              />
            )}

            <Button
              type="primary"
              shape="circle"
              icon={<SearchOutlined />}
              style={{
                background: "#006d75",
                border: "none",
                marginRight: "5px",
                width: "40px",
                height: "40px",
              }}
            />
          </div>
        </motion.div>

        <div style={{ padding: "40px", justifyContent: "end" }}>
          <Row
            justify="center"
            gutter={[16, 16]}
            style={{ marginBottom: "20px" }}
          >
            <Col xs={24} sm={16} md={12} lg={4}>
              <Select
                placeholder="Filter by Category"
                style={{ width: "100%", borderRadius: "30px", padding: "2px" }}
                value={selectedCategory}
                onChange={setSelectedCategory}
                allowClear
              >
                {parentCategories.map((category) => (
                  <Option key={category._id} value={category._id}>
                    {category.name}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col xs={24} sm={16} md={12} lg={4}>
              <Button
                type="primary"
                style={{
                  width: "100%",
                  borderRadius: "30px",
                  backgroundColor: "#006d75",
                  border: "none",
                }}
                href={
                  "/Creepys Program Catalog.pdf"
                }
              >
                Offline Course Download PDF
              </Button>
            </Col>
          </Row>


          {isLoading ? (
            <div style={{ textAlign: "center", padding: "50px" }}>
              <Spin size="large" />
            </div>
          ) : error ? (
            <Empty description="Failed to load Course" />
          ) : filteredCourses.length === 0 ? (
            <Empty description="No courses found" />
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate={isLoaded ? "visible" : "hidden"}
            >
              <Row gutter={[24, 24]} justify="center">
                {filteredCourses.map((course, index) => (
                  <Col xs={24} sm={12} md={8} lg={6} key={course._id}>
                    <motion.div variants={cardVariants} custom={index}>
                      <Card
                        className="card"
                        cover={
                          <Image
                            className="course-card-img"
                            alt={course.course_title}
                            src={course.course_image}
                            style={{ height: "180px", objectFit: "cover" }}
                            preview={false}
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
                          marginTop: 15,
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
                            style={{ marginBottom: "5px", color: "#006d75" }}
                          >
                            {course.course_title}
                          </Typography.Title>
                          <Typography.Text
                            style={{ fontSize: "14px", color: "#888" }}
                          >
                            <strong>Category:</strong> {course.category?.name}
                          </Typography.Text>
                          <Typography.Text
                            style={{ display: "block", marginTop: "10px" }}
                          >
                            <strong style={{ color: "#006d75" }}>Price:</strong>{" "}
                            ₹{course.price}
                          </Typography.Text>
                          <Typography.Text
                            style={{ display: "block", marginTop: "10px" }}
                          >
                            <strong style={{ color: "#006d75" }}>
                              Duration:
                            </strong>{" "}
                            {course.course_duration} mins
                          </Typography.Text>
                          <Typography.Text>
                            <strong style={{ color: "#006d75" }}>
                              Lessons:
                            </strong>{" "}
                            {course.lessons?.length}
                          </Typography.Text>
                        </div>
                        <Space
                          direction="vertical"
                          style={{ width: "100%", marginTop: "15px" }}
                        >
                          <Button
                            type="primary"
                            icon={<EyeOutlined />}
                            style={{
                              backgroundColor: "#006d75",
                              color: "white",
                              border: "none",
                              borderRadius: "18px",
                            }}
                            block
                            onClick={() => handleViewCourseDetails(course._id)}
                          >
                            View Course Details
                          </Button>
                          <Button
                            type="primary"
                            icon={<ShoppingCartOutlined />}
                            style={{
                              backgroundColor: "#006d75",
                              color: "white",
                              border: "none",
                              borderRadius: "18px",
                            }}
                            block
                            onClick={() => handleAddToCart(course)}
                          >
                            Add to Cart
                          </Button>
                        </Space>
                      </Card>
                    </motion.div>
                  </Col>
                ))}
              </Row>
            </motion.div>
          )}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7, duration: 0.8 }}
      >
        <CustomFooter />
      </motion.div>
    </>
  );
};

export default Course;
