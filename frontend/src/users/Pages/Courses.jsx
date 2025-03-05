import React from "react";
import { Typography, Card, Row, Col, Button, Spin } from "antd";
import Header from "../Global/Header";
import CustomFooter from "../Global/Footer";
import { useGetAllCoursesQuery } from "../../Slices/AdminApi"; // Import API hook

const Course = () => {
  const { data, isLoading, error } = useGetAllCoursesQuery();
  const courses = data?.courses || []; // Handle undefined data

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
            <Typography.Text type="danger">
              Failed to load courses. Please try again.
            </Typography.Text>
          ) : (
            <Row gutter={[24, 24]} justify="center">
              {courses.map((course) => (
                <Col xs={24} sm={12} md={8} lg={6} key={course._id}>
                  <Card
                    className="course-card"
                    cover={
                      <img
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
                        style={{ marginBottom: "10px" }}
                      >
                        {course.course_title}
                      </Typography.Title>
                      <Typography.Text style={{ color: "#666" }}>
                        {course.course_description}
                      </Typography.Text>
                      <Typography.Text
                        style={{ display: "block", marginTop: "10px" }}
                      >
                        <strong>Price:</strong> ₹{course.price}
                      </Typography.Text>
                      <Typography.Text>
                        <strong>Duration:</strong> {course.course_duration} hrs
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
          )}
        </div>
      </div>

      <CustomFooter />
    </>
  );
};

export default Course;
