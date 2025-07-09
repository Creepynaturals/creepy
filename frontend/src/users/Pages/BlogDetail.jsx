import React, { useState, useEffect, useRef } from "react";
import { useParams,useNavigate } from "react-router-dom";
import {
  Typography,
  Card,
  Image,
  Button,
  Divider,
  Skeleton,
  message,
  Tag,
} from "antd";
import { motion } from "framer-motion";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";
import { useGetBlogByIdQuery, useGetUserCoursesQuery } from "../../../../frontend/src/Slices/UserApi";

const { Title, Text, Paragraph } = Typography;

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      when: "beforeChildren",
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

const BlogDetail = () => {
  const { id } = useParams();
  const { data: blog, isLoading, isError, error } = useGetBlogByIdQuery(id);
  console.log(blog, 'data-blog')
  const [loaded, setLoaded] = useState(false);
  const videoRef = useRef(null);
  const { data } = useGetUserCoursesQuery();
  const courses = data?.courses || []
  const navigate = useNavigate();

  const getCourseById = (courseId) => {
    return courses.find((course) => course._id === courseId);
  };

  useEffect(() => {
    if (id) {
      setLoaded(true);
    } else {
      message.error("Invalid blog ID");
    }
  }, [id]);

  const getFormattedVideoUrl = (url) => {
    if (!url) return "";

    if (url.match(/^https?:\/\//)) {
      return url;
    }

    return `https://${url}`;
  };

  if (!id) {
    return (
      <>
        <Header />
        <div style={{ padding: "40px 10%", textAlign: "center" }}>
          <Title level={3} type="danger">
            Blog post not found
          </Title>
          <Button
            type="primary"
            onClick={() => window.history.back()}
            style={{
              backgroundColor: "#006d75",
              marginTop: "20px",
            }}
          >
            Back to Blog
          </Button>
        </div>
        <CustomFooter />
      </>
    );
  }

  if (isLoading) {
    return (
      <>
        <Header />
        <div style={{ padding: "40px 10%" }}>
          <Skeleton active paragraph={{ rows: 10 }} />
        </div>
        <CustomFooter />
      </>
    );
  }

  if (isError) {
    return (
      <>
        <Header />
        <div style={{ padding: "40px 10%", textAlign: "center" }}>
          <Title level={3} type="danger">
            {error?.data?.message || "Error loading blog post"}
          </Title>
          <Button
            type="primary"
            onClick={() => window.history.back()}
            style={{
              backgroundColor: "#006d75",
              marginTop: "20px",
            }}
          >
            Back to Blog
          </Button>
        </div>
        <CustomFooter />
      </>
    );
  }


  return (
    <>
      <Header />

      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        style={{
          backgroundColor: "#006d75",
          height: "300px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "20px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <motion.div
          initial={{ scale: 1.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.1 }}
          transition={{ duration: 1.5, delay: 0.5 }}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `url(${blog?.imageUrl}) center/cover no-repeat`,
            zIndex: 0,
          }}
        />

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          style={{ zIndex: 1 }}
        >
          <motion.div variants={itemVariants}>
            <Text
              style={{
                color: "#FFC107",
                textTransform: "uppercase",
                fontSize: "18px",
                fontWeight: "bold",
                letterSpacing: "1px",
                marginBottom: "10px",
              }}
            >
              Featured Article
            </Text>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Title
              level={1}
              style={{
                color: "white",
                marginBottom: "16px",
                textShadow: "0 2px 4px rgba(0,0,0,0.2)",
              }}
            >
              {blog?.title}
            </Title>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Text
              style={{
                color: "rgba(255,255,255,0.8)",
                fontSize: "16px",
                maxWidth: "800px",
              }}
            >
              {blog?.description || "A deep dive into this fascinating topic"}
            </Text>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Blog Content Section */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.8 }}
        style={{
          padding: "60px 15%",
          backgroundColor: "#f9f9f9",
          minHeight: "60vh",
        }}
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <Card
            style={{
              borderRadius: "12px",
              boxShadow: "0 8px 30px rgba(0, 0, 0, 0.08)",
              border: "none",
              overflow: "hidden",
            }}
          >
            {/* Meta Information */}
            <motion.div
              variants={itemVariants}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "32px",
                flexWrap: "wrap",
                gap: "16px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "50%", backgroundColor: "#006d75", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: "bold" }}>
                  {"A"}
                </div>
                <div>
                  <Text strong>Admin</Text>
                  <br />
                  <Text type="secondary">
                    {new Date(blog?.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </Text>
                </div>
              </div>
            </motion.div>

            {/* Featured Image */}
            {blog?.imageUrl && (
              <motion.div
                variants={itemVariants}
                style={{
                  marginBottom: "40px",
                  borderRadius: "8px",
                  overflow: "hidden",
                  boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
                }}
              >
                <Image
                  src={blog.imageUrl}
                  alt={blog.title}
                  style={{
                    width: "100%",
                    objectFit: "cover",
                  }}
                  preview={false}
                />
              </motion.div>
            )}

            {/* Blog Content */}
            <motion.div variants={itemVariants}>
              <Paragraph
                style={{
                  fontSize: "18px",
                  lineHeight: "1.8",
                  color: "#333",
                  marginBottom: "32px",
                }}
              >
                {blog?.description}
              </Paragraph>
            </motion.div>

            {/* Video Player */}
            {blog?.videoUrl && (
              <motion.div
                variants={itemVariants}
                style={{
                  marginBottom: "40px",
                  borderRadius: "8px",
                  overflow: "hidden",
                  boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
                }}
              >
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    aspectRatio: "16/9",
                    backgroundColor: "#000",
                  }}
                >
                  <video
                    ref={videoRef}
                    src={getFormattedVideoUrl(blog.videoUrl)}
                    controls
                    controlsList="nodownload"
                    poster={blog.imageUrl}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                    }}
                  />
                </div>
              </motion.div>
            )}

            {/* Sections */}
            {blog?.sections?.length > 0 && (
              <motion.div variants={containerVariants}>
                <Divider />
                {blog.sections.map((section, index) => (
                  <motion.div
                    key={section._id || index}
                    variants={itemVariants}
                    style={{ marginBottom: "40px" }}
                  >
                    {section.subtitle && (
                      <Title
                        level={3}
                        onClick={() => {
                          if (blog.course) {
                            navigate(`/course-details/${blog.course._id}`);
                          }
                        }}
                        style={{
                          color: "#006d75",
                          marginBottom: "16px",
                          position: "relative",
                          paddingLeft: "16px",
                          cursor:"pointer"
                        }}
                      >
                        <span
                          style={{
                            position: "absolute",
                            left: 0,
                            top: "50%",
                            transform: "translateY(-50%)",
                            width: "4px",
                            height: "24px",
                            backgroundColor: "#006d75",
                            borderRadius: "2px",
                          }}
                        />
                        {section.subtitle}
                      </Title>
                    )}
                    <Paragraph
                      style={{
                        fontSize: "17px",
                        lineHeight: "1.8",
                        color: "#444",
                      }}
                    >
                      {section.subdescription}
                    </Paragraph>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* Back Button */}
            <motion.div
              variants={itemVariants}
              style={{ textAlign: "center", marginTop: "48px" }}
            >
              <Button
                type="primary"
                onClick={() => window.history.back()}
                style={{
                  backgroundColor: "#006d75",
                  borderColor: "#006d75",
                  borderRadius: "6px",
                  padding: "0 32px",
                  height: "44px",
                  fontSize: "16px",
                }}
                size="large"
              >
                Back to Blog
              </Button>
            </motion.div>
          </Card>
        </motion.div>
      </motion.div>

      <CustomFooter />
    </>
  );
};

export default BlogDetail;