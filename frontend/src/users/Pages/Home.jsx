import React, { useState, useEffect } from "react";
import { Row, Col, Button, Card, Typography, Statistic, Spin } from "antd";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";
import LiveTelecast from "../../../../frontend/src/users/Components/LiveTelecast";
import PopularCourses from "../../../../frontend/src/users/Components/PopularCourses";
import ReviewsSection from "../../../../frontend/src/users/Components/ReviewSection";
import HeroSection from "../../../../frontend/src/users/Components/HeroSection";
import CountUp from "react-countup";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  useGetAllReviewsQuery,
  useGetAllUsersQuery,
  useGetAllUserCategoryQuery,
} from "../../Slices/UserApi";
import LogoCarousel from "../Components/LogoCarousal";
import AlumniCard from "../Components/AlumniCard";

const { Title, Text } = Typography;

const HomePage = () => {
  const navigate = useNavigate();
  const { data } = useGetAllReviewsQuery();
  const allReviews = data?.review || [];
  const totalRatings = allReviews.reduce(
    (sum, review) => sum + review.rating,
    0
  );
  const averageRating =
    allReviews.length > 0 ? totalRatings / allReviews.length : 0;

  const { data: users } = useGetAllUsersQuery();
  const user = users?.length;
  console.log(user);
  const { data: cat, isLoading } = useGetAllUserCategoryQuery();

  const categories =
    cat?.categories?.filter((cat) => !cat.parentCategory) || [];
  console.log("Overall Rating Average:", averageRating.toFixed(2));

  const stats = [
    { title: "Students Rating", value: averageRating, suffix: "/ 5" },
    { title: "Total Students", value: "250", suffix: "+" },
    { title: "Successfull Students", value: 200, suffix: "+" },
    { title: "Courses & Categories", value: 10, suffix: "+" },
  ];

  const [buttonStyle, setButtonStyle] = useState({
    padding: "30px 24px",
    fontSize: "18px",
  });

  useEffect(() => {
    const updateButtonStyle = () => {
      if (window.innerWidth < 576) {
        setButtonStyle({ padding: "15px 12px", fontSize: "14px" });
      } else if (window.innerWidth < 768) {
        setButtonStyle({ padding: "20px 16px", fontSize: "16px" });
      } else {
        setButtonStyle({ padding: "30px 24px", fontSize: "18px" });
      }
    };
    updateButtonStyle();
    window.addEventListener("resize", updateButtonStyle);
    return () => window.removeEventListener("resize", updateButtonStyle);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  };
  const fadeInUp = {
    hidden: { opacity: 0, y: 60 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6 },
    },
  };

  const titleVariants = {
    hidden: { y: -20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.8, ease: "easeOut" },
    },
  };

  return (
    <>
      <Header />

      <div style={{ maxWidth: "100vw", overflowX: "hidden" }}>
        <div className="homepage">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
          >
            <HeroSection />
          </motion.div>

          <motion.section
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            style={{ marginTop: "10px" }}
          >
            <LogoCarousel />
          </motion.section>

          <motion.section
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            style={{ marginTop: "10px" }}
          >
            <AlumniCard />
          </motion.section>

          <motion.section
            style={{
              padding: "40px",
              textAlign: "center",
              background: "#F8FFFE",
              marginTop: "10px",
            }}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={containerVariants}
          >
            <Row gutter={[16, 16]} justify="center">
              {stats.map((stat, index) => (
                <Col
                  key={index}
                  xs={24}
                  sm={12}
                  md={6}
                  style={{ display: "flex", justifyContent: "center" }}
                >
                  <motion.div
                    variants={itemVariants}
                    style={{
                      width: "100%",
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <Card
                      className="card"
                      style={{
                        width: "360px",
                        height: "190px",
                        textAlign: "center",
                        borderRadius: "14px",
                        background: "#F8FFFE",
                        boxShadow: "0 6px 15px rgba(0,0,0,0.1)",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        alignItems: "center",
                        transition: "transform 0.3s ease-in-out",
                      }}
                      hoverable
                    >
                      <h3
                        style={{
                          fontSize: "1.5rem",
                          fontWeight: "700",
                          marginBottom: "10px",
                          color: "#006d75",
                          letterSpacing: "0.5px",
                          textTransform: "uppercase",
                        }}
                      >
                        {stat.title}
                      </h3>
                      <h2
                        style={{
                          color: "#FFB800",
                          fontSize: "2rem",
                          textShadow: "1px 1px 4px rgba(0, 0, 0, 0.1)",
                        }}
                      >
                        <CountUp end={stat.value} duration={2} separator="," />{" "}
                        {stat.suffix}
                      </h2>
                    </Card>
                  </motion.div>
                </Col>
              ))}
            </Row>
          </motion.section>

          <motion.section
            style={{
              padding: "50px 0",
              textAlign: "center",
              background: "#F8FFFE",
            }}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            variants={containerVariants}
          >
            <motion.div variants={titleVariants}>
              <Title level={2}>Top Categories</Title>
              <Text>
                Pick your favorite course from our hand-picked categories.
              </Text>
            </motion.div>

            <Row gutter={[16, 16]} justify="center" style={{ marginTop: 30 }}>
              {isLoading ? (
                <Spin size="large" />
              ) : (
                categories?.map((category, index) => (
                  <Col
                    key={category.id || index}
                    xs={24}
                    sm={12}
                    md={6}
                    style={{ display: "flex", justifyContent: "center" }}
                  >
                    <motion.div
                      variants={itemVariants}
                      style={{ width: "100%", maxWidth: "300px" }}
                    >
                      <Card
                        hoverable
                        className="card"
                        cover={
                          <img
                            alt={category.name}
                            src={category.image || `/icon-${index + 1}.png`}
                            style={{
                              maxWidth: "100%",
                              height: "180px",
                              objectFit: "contain",
                              padding: "15px",
                            }}
                          />
                        }
                        style={{
                          width: "100%",
                          maxWidth: "300px",
                          height: "300px",
                          textAlign: "center",
                          borderRadius: "12px",
                          boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                          backgroundColor: "#F8FFFE",
                          fontFamily: "Kumbh Sans",
                        }}
                      >
                        <Card.Meta title={category.name} />
                      </Card>
                    </motion.div>
                  </Col>
                ))
              )}
            </Row>

            <motion.div
              style={{
                display: "flex",
                justifyContent: "center",
                marginTop: "40px",
              }}
              variants={itemVariants}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  type="default"
                  style={{
                    ...buttonStyle,
                    fontWeight: "bold",
                    border: "2px solid #006d75",
                    color: "#006d75",
                    borderRadius: "6px",
                  }}
                  onClick={() => navigate("/courses")}
                >
                  Explore All Courses
                </Button>
              </motion.div>
            </motion.div>
          </motion.section>

          <motion.section
            style={{ marginTop: "10px" }}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true, amount: 0.2 }}
          >
            <LiveTelecast />
          </motion.section>

          <motion.section
            style={{ marginTop: "10px" }}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true, amount: 0.2 }}
          >
            <PopularCourses />
          </motion.section>

          <motion.section
            style={{ marginTop: "10px" }}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true, amount: 0.2 }}
          >
            <ReviewsSection />
          </motion.section>
        </div>

        <motion.section
          style={{ marginTop: "10px" }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <CustomFooter />
        </motion.section>
      </div>
    </>
  );
};

export default HomePage;
