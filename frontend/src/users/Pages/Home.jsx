import React from "react";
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
import { PlayCircleOutlined } from "@ant-design/icons";
import Header from "../Global/Header";
import CustomFooter from "../Global/Footer";

const { Title, Text } = Typography;

const HomePage = () => {
  return (
    <>
      <Header />
      <div className="homepage">
        {/* Hero Section */}
        <section
          className="hero"
          style={{
            background: "#141414",
            padding: "80px 50px",
            color: "white",
          }}
        >
          <Row gutter={[24, 24]} align="middle">
            <Col xs={24} md={12}>
              <Title level={1} style={{ color: "#fff" }}>
                Start your Natural{" "}
                <span style={{ color: "#FFC107" }}>Skincare</span> Business in
                any country
              </Title>
              <Text style={{ fontSize: 18, color: "#ddd" }}>
                Build the business of your dreams. <br />
                Become an Organic Skincare Entrepreneur. <br />
                Create unique organic cosmetics.
              </Text>
              <div style={{ marginTop: "20px" }}>
                <Button
                  type="primary"
                  size="large"
                  style={{ marginRight: "10px" }}
                >
                  Get Started
                </Button>
                <Button size="large" icon={<PlayCircleOutlined />} ghost>
                  Watch Intro
                </Button>
              </div>
            </Col>
            <Col xs={24} md={12}>
              <Image
                src="/assets/hero-image.jpg"
                width={350}
                style={{ borderRadius: "50%" }}
                preview={false}
              />
            </Col>
          </Row>
        </section>

        {/* Statistics Section */}
        <section
          style={{ padding: "50px 0", textAlign: "center", background: "#fff" }}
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
            padding: "50px 0",
            textAlign: "center",
            background: "#F5F5F5",
          }}
        >
          <Title level={2}>Top Categories</Title>
          <Text>
            Pick your favorite course from our hand-picked categories.
          </Text>
          <Row justify="center" gutter={[16, 16]} style={{ marginTop: 20 }}>
            {["Skin Care", "Hair Care", "Soap Making", "Wellness Courses"].map(
              (category, index) => (
                <Col key={index} xs={12} md={6}>
                  <Card
                    hoverable
                    cover={
                      <img
                        alt={category}
                        src={`/assets/${category
                          .toLowerCase()
                          .replace(/\s/g, "-")}.png`}
                      />
                    }
                  >
                    <Card.Meta title={category} />
                  </Card>
                </Col>
              )
            )}
          </Row>
        </section>

        {/* Live Telecast */}
        <section style={{ padding: "50px 0", textAlign: "center" }}>
          <Title level={2}>Live Telecast</Title>
          <Text>Stay tuned for real-time updates!</Text>
          <div style={{ marginTop: "20px" }}>
            <iframe
              width="800"
              height="450"
              src="https://www.youtube.com/embed/your-video-id"
              title="Live Telecast"
              frameBorder="0"
              allowFullScreen
            ></iframe>
          </div>
        </section>

        {/* Popular Courses Section */}
        <section
          style={{
            padding: "50px 0",
            textAlign: "center",
            background: "#F5F5F5",
          }}
        >
          <Title level={2}>Popular Courses</Title>
          <Text>A curated collection of amazing courses.</Text>
          <Row justify="center" gutter={[16, 16]} style={{ marginTop: 20 }}>
            {["Skincare", "Hair Care", "Soap Making"].map((course, index) => (
              <Col key={index} xs={24} md={8}>
                <Card
                  hoverable
                  cover={
                    <img alt={course} src={`/assets/course${index + 1}.png`} />
                  }
                >
                  <Card.Meta
                    title={`${course} Course`}
                    description={`15 Lessons • 4h 0m • Beginner`}
                  />
                  <div style={{ marginTop: "10px", fontWeight: "bold" }}>
                    ₹56
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </section>

        {/* Reviews & Ratings */}
        <section style={{ padding: "50px 0", textAlign: "center" }}>
          <Title level={2}>Reviews & Ratings</Title>
          <Text>Average client rating 4.8/5</Text>
          <Carousel
            autoplay
            dots={{ className: "carousel-dots" }}
            style={{ marginTop: 20 }}
          >
            <div>
              <Card>
                <Card.Meta
                  title="⭐ 4.9/5 for Wellness Courses"
                  description='"Great course! Highly recommended!" - Carter'
                />
              </Card>
            </div>
            <div>
              <Card>
                <Card.Meta
                  title="⭐ 4.9/5 for Soap Making"
                  description='"Very detailed and easy to follow!" - Jamie'
                />
              </Card>
            </div>
          </Carousel>
        </section>

        {/* Footer */}
        <footer
          style={{
            background: "#141414",
            color: "white",
            textAlign: "center",
            padding: "20px 0",
          }}
        >
          <Text>© 2025 Creepy’s Cosmetics. All rights reserved.</Text>
        </footer>
      </div>
      <CustomFooter />
    </>
  );
};

export default HomePage;
