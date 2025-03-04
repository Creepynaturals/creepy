import React, { useContext, useState, useEffect } from "react";
import {
  Row,
  Col,
  Button,
  Card,
  Typography,
  Statistic,
  Carousel,
  Image,
} from "antd";
import {
  PlayCircleOutlined,
  ShoppingCartOutlined,
  ArrowRightOutlined,
} from "@ant-design/icons";
import Header from "../Global/Header";
import CustomFooter from "../Global/Footer";
import LiveTelecast from "../Components/LiveTelecast";
import PopularCourses from "../Components/PopularCourses";
import ReviewsSection from "../Components/ReviewSection";
import HeroSection from "../Components/HeroSection";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;
const courses = [
  {
    name: "Skincare",
    lessons: 15,
    duration: "4h 0m",
    level: "Beginner",
    price: "₹560",
  },
  {
    name: "Hair Care",
    lessons: 18,
    duration: "5h 30m",
    level: "Intermediate",
    price: "₹750",
  },
  {
    name: "Soap Making",
    lessons: 12,
    duration: "3h 45m",
    level: "Beginner",
    price: "₹450",
  },
];
const HomePage = () => {
  const navigate = useNavigate();

  const [buttonStyle, setButtonStyle] = useState({
    padding: "30px 24px",
    fontSize: "18px",
    gap: "12px",
  });

  useEffect(() => {
    const updateButtonStyle = () => {
      if (window.innerWidth < 576) {
        // Mobile screens
        setButtonStyle({ padding: "20px 16px", fontSize: "14px", gap: "6px" });
      } else if (window.innerWidth < 768) {
        // Small tablets
        setButtonStyle({ padding: "24px 18px", fontSize: "16px", gap: "8px" });
      } else {
        // Default (larger screens)
        setButtonStyle({ padding: "30px 24px", fontSize: "18px", gap: "12px" });
      }
    };

    updateButtonStyle();
    window.addEventListener("resize", updateButtonStyle);
    return () => window.removeEventListener("resize", updateButtonStyle);
  }, []);

  return (
    <>
      <Header />
      <div className="homepage">
        {/* Hero Section */}
        <HeroSection />

        {/* Statistics Section */}
        <section
          style={{
            padding: "70px 0", // Increased padding for better spacing

            textAlign: "center",
            background: "#F5F5F5",
          }}
        >
          <Row justify="center" gutter={[16, 16]}>
            <Col xs={12} md={6}>
              <Statistic title="International Rating" value={4} suffix="/5" />
            </Col>
            <Col xs={12} md={6}>
              <Statistic title="Successful Students" value="10,000+" />
            </Col>
            <Col xs={12} md={6}>
              <Statistic title="Teachers & Professors" value="2,000+" />
            </Col>
            <Col xs={12} md={6}>
              <Statistic title="Subjects & Skills" value="200+" />
            </Col>
          </Row>
        </section>

        {/* Categories Section */}
        <section
          style={{
            padding: "70px 0",
            marginBottom: "10px",
            textAlign: "center",
            background: "#F5F5F5",
            position: "relative",
          }}
        >
          <Title level={2}>Top Categories</Title>
          <Text>
            Pick your favorite course from our hand-picked categories.
          </Text>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              marginTop: 30,
            }}
          >
            <Row
              gutter={[32, 32]} // Increased spacing between cards
              style={{
                display: "flex",
                justifyContent: "center",
                maxWidth: "1000px",
              }}
            >
              {[
                { name: "Skin Care", img: "/icon-1.png" },
                { name: "Hair Care", img: "/icon-2.png" },
                { name: "Soap Making", img: "/icon-3.png" },
                { name: "Wellness Courses", img: "/icon-4.png" },
              ].map((category, index) => (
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
                        alt={category.name}
                        src={category.img}
                        style={{
                          maxWidth: "100%",
                          height: "180px",
                          objectFit: "contain",
                          padding: "15px",
                        }}
                      />
                    }
                    style={{
                      width: "250px", // Increased card width
                      height: "300px", // Increased card height
                      textAlign: "center",
                      transition: "all 0.3s ease-in-out",
                      borderRadius: "12px",
                      boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                      margin: "10px", // Extra spacing between cards
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "scale(1.08)";
                      e.currentTarget.style.boxShadow =
                        "0 8px 20px rgba(0,0,0,0.2)"; // Enhanced shadow on hover
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "scale(1)";
                      e.currentTarget.style.boxShadow =
                        "0 4px 10px rgba(0,0,0,0.1)";
                    }}
                  >
                    <Card.Meta title={category.name} />
                  </Card>
                </Col>
              ))}
            </Row>
          </div>

          {/* Button Section */}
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
                ...buttonStyle,
                fontWeight: "bold",
                border: "2px solid #03071E",
                borderRadius: "6px",
                background: "transparent",
                color: "#03071E",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.3s ease-in-out",
                textTransform: "uppercase",
                width: "100%",
                maxWidth: "300px",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#0C0847";
                e.currentTarget.style.color = "#FFF";
                e.currentTarget.style.border = "2px solid #0C0847";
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

        {/* Live Telecast */}
        <section style={{ marginBottom: "10px" }}>
          <LiveTelecast />
        </section>

        {/* Popular Courses Section */}
        <section style={{ marginBottom: "10px" }}>
          <PopularCourses />
        </section>

        {/* Reviews & Ratings */}
        <section style={{ marginBottom: "10px" }}>
          <ReviewsSection />
        </section>
      </div>
      <CustomFooter />
    </>
  );
};

export default HomePage;
