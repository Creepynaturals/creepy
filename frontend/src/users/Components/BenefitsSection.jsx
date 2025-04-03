import React, { useEffect, useState } from "react";
import { Typography, Row, Col, Card } from "antd";
import { BookOutlined, KeyOutlined, TeamOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

const features = [
  {
    title: "High Quality Courses",
    description:
      "High-quality courses provide expert knowledge, practical skills, and in-depth learning experiences.",
    icon: <BookOutlined style={{ fontSize: "50px", color: "#006D75" }} />,
  },
  {
    title: "Life Time Access",
    description:
      "Lifetime access means you can use the course indefinitely without expiration. Enjoy learning at your own pace anytime.",
    icon: <KeyOutlined style={{ fontSize: "50px", color: "#006D75" }} />,
  },
  {
    title: "Expert Training",
    description:
      "Expert Training courses provide in-depth knowledge and hands-on training from industry professionals.",
    icon: <TeamOutlined style={{ fontSize: "50px", color: "#006D75" }} />,
  },
];

const BenefitsSection = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const section = document.getElementById("benefits-section");
      if (section) {
        const sectionPosition = section.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        
        if (sectionPosition.top < windowHeight * 0.8) {
          setIsVisible(true);
        }
      }
    };

    handleScroll();
    
    window.addEventListener("scroll", handleScroll);
    
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const slideInStyle = {
    opacity: isVisible ? 1 : 0,
    transform: isVisible ? "translateX(0)" : "translateX(-50px)",
    transition: "opacity 0.8s ease, transform 0.8s ease",
  };

  return (
    <div
      id="benefits-section"
      style={{
        background: "#ffffff",
        padding: "60px 20px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
      }}
    >

      <Title
        level={2}
        style={{ 
          color: "#141414", 
          fontWeight: "bold", 
          marginBottom: "10px", 
          fontSize:"48px",
          ...slideInStyle,
          transitionDelay: "0.2s"
        }}
      >
        The Best <span style={{ color: "#FFBE00" }}>Beneficial</span> Side of
        Sigma
      </Title>
      <Text style={{ 
        color: "#4F4F4F", 
        fontSize: "18px", 
        maxWidth: "600px",
        ...slideInStyle,
        transitionDelay: "0.4s"
      }}>
        A curated collection of amazing courses, chosen based on popularity and
        ratings by students.
      </Text>

      {/* Features Section */}
      <Row
        gutter={[24, 32]} 
        justify="center"
        style={{
          marginTop: "30px",
          width: "100%",
          maxWidth: "1200px", 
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
            style={{ 
              display: "flex", 
              justifyContent: "center",
            }}
          >
            <Card
              bordered={false}
              style={{
                width: "100%",
                maxWidth: "320px", 
                height: "100%", 
                textAlign: "center",
                borderRadius: "12px",
                boxShadow: "0 6px 20px rgba(0, 0, 0, 0.08)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                ...slideInStyle,
                transitionDelay: `${0.6 + index * 0.2}s`
              }}
              hoverable
            >
              <div
                style={{
                  width: "70px",
                  height: "70px",
                  margin: "0 auto 15px",
                  background: "#F8FFFE",
                  borderRadius: "40%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {feature.icon}
              </div>
              <Title
                level={4}
                style={{ color: "#006d75", marginBottom: "8px", fontSize:"24px" }}
              >
                {feature.title}
              </Title>
              <Text style={{ color: "#4F4F4F", fontSize: "18px", flex: 1 }}>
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