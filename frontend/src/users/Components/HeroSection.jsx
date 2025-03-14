import { Row, Col, Typography, Button, Image } from "antd";
import { PlayCircleOutlined, ArrowRightOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const { Title, Text } = Typography;

const HeroSection = () => {
  const navigate = useNavigate();
  return (
    <section
      style={{
        background: "#0C0847",
        padding: "80px 20px",
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
      }}
    >
      <Row
        gutter={[24, 24]}
        align="middle"
        justify="center"
        style={{ maxWidth: "1200px", width: "100%" }}
      >
        {/* Left Text Section */}
        <Col xs={24} md={12} style={{ textAlign: "left" }}>
          {/* Logo */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-start",
              marginBottom: "15px",
            }}
          ></div>

          {/* Heading */}
          <Title
            level={1}
            style={{
              color: "#fff",
              fontWeight: "bold",
              fontSize: "clamp(28px, 5vw, 50px)",
              lineHeight: "1.2",
            }}
          >
            Start your Natural{" "}
            <span style={{ color: "#FFC107", textDecoration: "underline" }}>
              Skincare
            </span>{" "}
            Business in any country
          </Title>

          <div style={{ marginBottom: "20px" }}>
            {[
              "Build the business of your dreams",
              "Become an Organic Skincare Entrepreneur",
              "Create unique organic cosmetics",
              "Creepys Natural Care Academy (A Central Government affiliated Vocational Service)",
              "International Accreditation Global Partners LAPT - London Academy of professional Training",
              "GSAAA - Global Standarization and Accreditation Agency",
            ].map((point, index) => (
              <Text
                key={index}
                style={{
                  fontSize: "clamp(14px, 2vw, 18px)",
                  color: "#ddd",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  marginBottom: "8px",
                }}
              >
                <ArrowRightOutlined
                  style={{ color: "#FFC107", fontSize: "18px" }}
                />
                {point}
              </Text>
            ))}
          </div>
          {/* Buttons */}
          <div
            style={{
              marginTop: "25px",
              display: "flex",
              flexWrap: "wrap",
              gap: "15px",
            }}
          >
            {/* Get Started Button */}
            <Button
              type="primary"
              size="large"
              style={{
                backgroundColor: "#FFC107",
                borderColor: "#FFC107",
                color: "#0C0847",
                fontWeight: "bold",
                padding: "12px 32px",
                borderRadius: "30px",
                fontSize: "clamp(16px, 2vw, 18px)",
                transition: "all 0.3s ease-in-out",
                flex: "1 1 auto",
                minWidth: "160px",
                cursor: "pointer",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#fff";
                e.currentTarget.style.color = "#FFC107";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#FFC107";
                e.currentTarget.style.color = "#0C0847";
              }}
              onClick={() => navigate("/login")} // Navigate to login page
            >
              Get Started
            </Button>

            {/* Watch Intro Button */}
            <Button
              size="large"
              style={{
                color: "#fff",
                fontWeight: "bold",
                fontSize: "clamp(16px, 2vw, 18px)",
                padding: "12px 32px",
                borderRadius: "30px",
                transition: "all 0.3s ease-in-out",
                backgroundColor: "transparent",
                border: "2px solid #FFC107",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                flex: "1 1 auto",
                minWidth: "160px",
                cursor: "pointer",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#FFC107";
                e.currentTarget.style.color = "#0C0847";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
                e.currentTarget.style.color = "#fff";
              }}
              onClick={() =>
                window.open(
                  "https://www.youtube.com/watch?v=WS578vPSxBM",
                  "_blank"
                )
              }
            >
              <PlayCircleOutlined
                style={{
                  fontSize: "clamp(20px, 2.5vw, 28px)",
                }}
              />
              Watch Intro
            </Button>
          </div>
        </Col>

        {/* Right Image Section */}
        <Col
          xs={24}
          md={12}
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            marginTop: "20px",
          }}
        >
          <div
            style={{
              width: "clamp(250px, 50vw, 400px)",
              height: "clamp(250px, 50vw, 400px)",
              borderRadius: "50%",
              overflow: "hidden",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "white",
            }}
          >
            <Image
              src="https://creepysnaturalcare.com/wp-content/uploads/2019/11/abt.png"
              width={"100%"}
              height={"100%"}
              style={{ objectFit: "cover" }}
              preview={false}
            />
          </div>
        </Col>
      </Row>
    </section>
  );
};

export default HeroSection;
