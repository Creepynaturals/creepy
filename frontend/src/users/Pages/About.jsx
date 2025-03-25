import React from "react";
import { Typography, Image } from "antd";
import { CheckOutlined } from "@ant-design/icons";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";
import ReviewsSection from "../../../../frontend/src/users/Components/ReviewSection";
import LogoCarousel from "../../../../frontend/src/users/Components/LogoCarousal";
import BenefitsSection from "../../../../frontend/src/users/Components/BenefitsSection";
const About = () => {
  return (
    <>
      <Header />
      <div style={{ fontFamily: "Arial, sans-serif" }}>
        {/* Header Section */}
        <div
          style={{
            backgroundColor: "#0B0B5C",
            height: "200px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          <Typography.Text
            style={{
              color: "#FFC107",
              textTransform: "uppercase",
              fontSize: "18px", // Increased font size
              fontWeight: "bold",
              letterSpacing: "1px",
            }}
          >
            About Us
          </Typography.Text>
          <Typography.Title
            level={1} // Increased heading level for larger size
            style={{ color: "#fff", margin: 0, fontSize: "32px" }} // Increased font size
          >
            Creepys Natural Care
          </Typography.Title>
        </div>

        {/* Content Section */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            padding: "50px",
            backgroundColor: "#fff",
            maxWidth: "1200px",
            margin: "0 auto",
          }}
        >
          {/* Left Text Content */}
          <div
            style={{
              flex: "1",
              minWidth: "300px",
              padding: "20px",
              textAlign: "center",
            }}
          >
            <Typography.Text
              style={{
                color: "#FFC107",
                textTransform: "uppercase",
                fontSize: "14px",
                fontWeight: "bold",
              }}
            >
              About Us
            </Typography.Text>
            <Typography.Title level={2} style={{ margin: "10px 0" }}>
              Hi! I'm Kavitha Anand
            </Typography.Title>
            <Typography.Paragraph
              style={{ fontSize: "16px", color: "#555", lineHeight: "1.6" }}
            >
              Creepys Natural Care, is one of the leading herbal cosmetics
              products like hair care & skin care in Chennai, Tamil Nadu. We
              have hands-on experience in herbal products manufacturing. With
              this short period of time, we step into hundreds of attainments
              and gratification to our treasured customers.
            </Typography.Paragraph>


            {/* Bullet Points */}
            <Typography.Paragraph
              style={{
                fontSize: "16px",
                color: "#333",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CheckOutlined style={{ color: "#FFC107", marginRight: "8px" }} />
              We don’t teach you to be a recipe follower, we train you to be an
              innovator.
            </Typography.Paragraph>
            <Typography.Paragraph
              style={{
                fontSize: "16px",
                color: "#333",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CheckOutlined style={{ color: "#FFC107", marginRight: "8px" }} />
              Life is full of beauty, one just has to notice it.
            </Typography.Paragraph>
            <Typography.Paragraph
              style={{
                fontSize: "16px",
                color: "#333",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CheckOutlined style={{ color: "#FFC107", marginRight: "8px" }} />
              Creepys Natural Care Academy
              (A Central Government of Vocational Service)
            </Typography.Paragraph>
            <Typography.Paragraph
              style={{
                fontSize: "16px",
                color: "#333",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CheckOutlined style={{ color: "#FFC107", marginRight: "8px" }} />
              International Accreditation Global Partners
              LAPT - London Academy of professional Training
            </Typography.Paragraph>

            <Typography.Paragraph
              style={{
                fontSize: "16px",
                color: "#333",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CheckOutlined style={{ color: "#FFC107", marginRight: "8px" }} />
              GSAAA - Global Standarization and Accreditation Agency
            </Typography.Paragraph>
          </div>

          {/* Right Image Content */}
          <div
            style={{
              flex: "1",
              minWidth: "300px",
              display: "flex",
              justifyContent: "center",
              padding: "20px",
            }}
          >
            <Image
              src="/about-us-01.png"
              alt="Kavitha Anand"
              style={{
                width: "100%",
                maxWidth: "450px",
                borderRadius: "5px",
                height: "auto",
              }}
            />
          </div>
        </div>
      </div>
      <LogoCarousel />
      <BenefitsSection />
      <ReviewsSection />
      <CustomFooter />
    </>
  );
};

export default About;
