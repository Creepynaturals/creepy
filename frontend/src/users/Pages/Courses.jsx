import React from "react";
import { Typography, Card, Row, Col, Button } from "antd";
import Header from "../Global/Header";
import CustomFooter from "../Global/Footer";

const courses = [
  {
    id: 1,
    title: "Full-Stack Web Development",
    description: "Learn to build modern web applications from scratch.",
    image: "/icon-1.png",
  },
  {
    id: 2,
    title: "Data Science & Machine Learning",
    description: "Master data science techniques and build AI models.",
    image: "/icon-2.png",
  },
  {
    id: 3,
    title: "UI/UX Design Mastery",
    description: "Create stunning user experiences and design interfaces.",
    image: "/icon-3.png",
  },
  {
    id: 4,
    title: "Cybersecurity Fundamentals",
    description: "Understand security threats and how to prevent them.",
    image: "/icon-4.png",
  },
  {
    id: 5,
    title: "Digital Marketing Strategy",
    description: "Develop marketing campaigns that drive engagement and sales.",
    image: "/icon-4.png",
  },
  {
    id: 6,
    title: "Cloud Computing & DevOps",
    description: "Learn cloud deployment, automation, and CI/CD pipelines.",
    image: "/icon-3.png",
  },
  {
    id: 7,
    title: "Blockchain & Cryptocurrency",
    description:
      "Explore blockchain technology and cryptocurrency development.",
    image: "/icon-2.png",
  },
  {
    id: 8,
    title: "Artificial Intelligence & Robotics",
    description: "Dive into AI concepts and the future of robotics.",
    image: "/icon-1.png",
  },
];

const Course = () => {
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
          <Row gutter={[24, 24]} justify="center">
            {courses.map((course) => (
              <Col xs={24} sm={12} md={8} lg={6} key={course.id}>
                <Card
                  className="course-card"
                  cover={
                    <img
                      className="course-card-img"
                      alt={course.title}
                      src={course.image}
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
                      style={{ marginBottom: "10px" }}
                    >
                      {course.title}
                    </Typography.Title>
                    <Typography.Text style={{ color: "#666" }}>
                      {course.description}
                    </Typography.Text>
                  </div>
                  <Button
                    type="primary"
                    style={{
                      marginTop: "15px",
                      backgroundColor: "transparent",
                      color: "#0B0B5C",
                      border: "1px solid #0B0B5C",
                      fontWeight: "bold",
                    }}
                    block
                  >
                    Learn More
                  </Button>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </div>

      <CustomFooter />
    </>
  );
};

export default Course;
