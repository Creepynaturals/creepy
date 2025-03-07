import React, { useState, useEffect } from "react";
import { Row, Col, Button, Card, Typography, Statistic } from "antd";
import Header from "../Global/Header";
import CustomFooter from "../Global/Footer";
import LiveTelecast from "../Components/LiveTelecast";
import PopularCourses from "../Components/PopularCourses";
import ReviewsSection from "../Components/ReviewSection";
import HeroSection from "../Components/HeroSection";
import CountUp from "react-countup";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  useGetAllReviewsQuery,
  useGetAllUsersQuery,
} from "../../Slices/UserApi";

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
  const user = users?.count;
  console.log(user);

  console.log("Overall Rating Average:", averageRating.toFixed(2));

  const stats = [
    { title: "International Rating", value: averageRating, suffix: "/5" },
    { title: "Total Students", value: user, suffix: "+" },
    { title: "Teachers & Professors", value: 2000, suffix: "+" },
    { title: "Subjects & Skills", value: 200, suffix: "+" },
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

  return (
    <div style={{ maxWidth: "100vw", overflowX: "hidden" }}>
      <Header />
      <div className="homepage">
        <HeroSection />

        <section
          style={{
            padding: "30px",
            textAlign: "center",
            background: "#F5F5F5",
          }}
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
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: index * 0.2 }}
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <Card
                    style={{
                      width: "220px", // Fixed width for all cards
                      height: "140px", // Fixed height for all cards
                      textAlign: "center",
                      borderRadius: "12px",
                      boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <h3
                      style={{
                        fontSize: "1rem",
                        fontWeight: 600,
                        marginBottom: "8px",
                      }}
                    >
                      {stat.title}
                    </h3>
                    <h2
                      style={{
                        color: "#1890ff",
                        fontSize: "1.8rem",
                        fontWeight: 700,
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
        </section>
        <section
          style={{
            padding: "50px 0",
            textAlign: "center",
            background: "#F5F5F5",
          }}
        >
          <Title level={2}>Top Categories</Title>
          <Text>
            Pick your favorite course from our hand-picked categories.
          </Text>

          <Row gutter={[16, 16]} justify="center" style={{ marginTop: 30 }}>
            {["Skin Care", "Hair Care", "Soap Making", "Wellness Courses"].map(
              (category, index) => (
                <Col
                  key={index}
                  xs={24}
                  sm={12}
                  md={6}
                  style={{ display: "flex", justifyContent: "center" }}
                >
                  <Card
                    hoverable
                    cover={
                      <img
                        alt={category}
                        src={`/icon-${index + 1}.png`}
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
                      maxWidth: "250px",
                      height: "300px",
                      textAlign: "center",
                      borderRadius: "12px",
                      boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                    }}
                  >
                    <Card.Meta title={category} />
                  </Card>
                </Col>
              )
            )}
          </Row>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginTop: "40px",
            }}
          >
            <Button
              type="default"
              style={{
                ...buttonStyle,
                fontWeight: "bold",
                border: "2px solid #03071E",
                borderRadius: "6px",
              }}
              onClick={() => navigate("/courses")}
            >
              Explore All Courses
            </Button>
          </div>
        </section>

        <section style={{ marginTop: "10px" }}>
          <LiveTelecast />
        </section>
        <section style={{ marginTop: "10px" }}>
          <PopularCourses />
        </section>
        <section style={{ marginTop: "10px" }}>
          <ReviewsSection />
        </section>
      </div>
      <section style={{ marginTop: "10px" }}>
        <CustomFooter />
      </section>
    </div>
  );
};

export default HomePage;
