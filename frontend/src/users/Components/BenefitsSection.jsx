import React from "react";
import { Typography, Row, Col, Card } from "antd";
import { BookOutlined, KeyOutlined, TeamOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

const features = [
  {
    title: "High Quality Courses",
    description:
      "High-quality courses provide expert knowledge, practical skills, and in-depth learning experiences.",
    icon: <BookOutlined style={{ fontSize: "50px", color: "#2C2C54" }} />,
  },
  {
    title: "Life Time Access",
    description:
      "Lifetime access means you can use the course indefinitely without expiration. Enjoy learning at your own pace anytime.",
    icon: <KeyOutlined style={{ fontSize: "50px", color: "#2C2C54" }} />,
  },
  {
    title: "Expert Training",
    description:
      "Expert Training courses provide in-depth knowledge and hands-on training from industry professionals.",
    icon: <TeamOutlined style={{ fontSize: "50px", color: "#2C2C54" }} />,
  },
];

const BenefitsSection = () => {
  return (
    <div
      style={{
        background: "#ffffff",
        padding: "60px 20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
      }}
    >
      {/* Title Section */}
      <Title
        level={2}
        style={{ color: "#141414", fontWeight: "bold", marginBottom: "10px" }}
      >
        The Best <span style={{ color: "#FFBE00" }}>Beneficial</span> Side of
        Sigma
      </Title>
      <Text style={{ color: "#4F4F4F", fontSize: "16px", maxWidth: "600px" }}>
        A curated collection of amazing courses, chosen based on popularity and
        ratings by students.
      </Text>

      {/* Features Section */}
      <Row
        gutter={[24, 32]} // Proper spacing between cards
        justify="center"
        style={{
          marginTop: "30px",
          width: "100%",
          maxWidth: "1200px", // Ensures the section is centered
          padding: "0 20px",
          marginLeft: "auto",
          marginRight: "auto",
        }}
      >
        {features.map((feature, index) => (
          <Col
            key={index}
            xs={24}
            sm={12}
            md={8}
            style={{ display: "flex", justifyContent: "center" }}
          >
            <Card
              bordered={false}
              style={{
                width: "100%",
                maxWidth: "320px", // Same width for all
                height: "100%", // Ensures all cards have the same height
                textAlign: "center",
                padding: "25px",
                borderRadius: "12px",
                boxShadow: "0 6px 20px rgba(0, 0, 0, 0.08)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between", // Adjusts content spacing
              }}
              hoverable
            >
              <div
                style={{
                  width: "70px",
                  height: "70px",
                  margin: "0 auto 15px",
                  background: "#EFEFFF",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {feature.icon}
              </div>
              <Title
                level={4}
                style={{ color: "#141414", marginBottom: "8px" }}
              >
                {feature.title}
              </Title>
              <Text style={{ color: "#4F4F4F", fontSize: "14px", flex: 1 }}>
                {feature.description}
              </Text>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default BenefitsSection;
