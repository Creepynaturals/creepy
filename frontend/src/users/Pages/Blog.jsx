import React, { useState, useEffect } from "react";
import { Typography, Card, Row, Col, Button, Skeleton } from "antd";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";
import { useGetAllUserBlogsQuery } from "../../../../frontend/src/Slices/UserApi";
import { Link } from "react-router-dom";

const { Title, Text, Paragraph } = Typography;

const Blog = () => {
  const { data: blogs, isLoading, isError } = useGetAllUserBlogsQuery();
  console.log(blogs, 'blogs')
  const [loaded, setLoaded] = useState(false);


  useEffect(() => {
    setLoaded(true);
  }, []);

  if (isLoading) {
    return (
      <>
        <Header />
        <div style={{ padding: "24px" }}>
          <Row gutter={[24, 24]}>
            {[1, 2, 3].map((item) => (
              <Col xs={24} sm={12} lg={8} key={item}>
                <Card>
                  <Skeleton active avatar paragraph={{ rows: 3 }} />
                </Card>
              </Col>
            ))}
          </Row>
        </div>
        <CustomFooter />
      </>
    );
  }

  if (isError) {
    return (
      <>
        <Header />
        <div style={{ padding: "24px", textAlign: "center" }}>
          <Title level={4} type="danger">
            Error loading blogs. Please try again later.
          </Title>
        </div>
        <CustomFooter />
      </>
    );
  }

  return (
    <>
      <Header />

      {/* Hero Section with Animation */}
      <div
        style={{
          backgroundColor: "#006d75",
          height: "250px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "20px",
          opacity: loaded ? 1 : 0,
          transform: `translateY(${loaded ? 0 : -50}px)`,
          transition: "opacity 0.8s ease-out, transform 0.8s ease-out",
        }}
      >
        <Text
          style={{
            color: "#FFC107",
            textTransform: "uppercase",
            fontSize: "18px",
            fontWeight: "bold",
            letterSpacing: "1px",
          }}
        >
          Our Blog
        </Text>

        <Title
          level={1}
          style={{
            color: "#fff",
            margin: "10px 0",
            fontSize: "36px",
            fontWeight: "bold",
          }}
        >
          Stories and Insights
        </Title>
      </div>

      {/* Blog Grid Section with Staggered Animation */}
      <div
        style={{
          padding: "40px 10%",
          textAlign: "center",
          backgroundColor: "#f5f5f5",
        }}
      >
        <Row gutter={[24, 24]}>
          {blogs?.map((blog, index) => (
            <Col
              key={blog._id}
              xs={24}
              sm={12}
              lg={8}
              style={{
                opacity: loaded ? 1 : 0,
                transform: `translateY(${loaded ? 0 : 50}px)`,
                transition: `opacity 0.8s ease-out ${index * 0.1
                  }s, transform 0.8s ease-out ${index * 0.1}s`,
              }}
            >
              <Card
                hoverable
                cover={
                  <div style={{ height: "200px", overflow: "hidden" }}>
                    <img
                      alt={blog.title}
                      src={
                        blog.imageUrl || "https://via.placeholder.com/300x200"
                      }
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        transition: "transform 0.3s ease-in-out",
                      }}
                      onMouseOver={(e) =>
                        (e.currentTarget.style.transform = "scale(1.05)")
                      }
                      onMouseOut={(e) =>
                        (e.currentTarget.style.transform = "scale(1)")
                      }
                    />
                  </div>
                }
                style={{
                  boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
                  borderRadius: "10px",
                  overflow: "hidden",
                }}
              >
                <Card.Meta
                  title={
                    <Text strong style={{ fontSize: "18px" }}>
                      {blog.title}
                    </Text>
                  }
                  description={
                    <>
                      <Paragraph
                        ellipsis={{ rows: 3 }}
                        style={{
                          marginBottom: "12px",
                          textAlign: "left",
                          color: "#666",
                        }}
                      >
                        {blog.description}
                      </Paragraph>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                        }}
                      >
                        <Text type="secondary" style={{ fontSize: "12px" }}>
                          {new Date(blog.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            }
                          )}
                        </Text>
                        <Link to={`/blog/${blog._id}`}>
                          <Text strong style={{ color: "#006d75" }}>
                            Read More →
                          </Text>
                        </Link>
                      </div>
                    </>
                  }
                />
              </Card>
            </Col>
          ))}
        </Row>


      </div>

      <CustomFooter />
    </>
  );
};

export default Blog;
