import React, { useState, useEffect } from "react";
import { Carousel, Card, Typography, Image } from "antd";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";

const { Title, Paragraph } = Typography;

const certificates = [
  {
    image: "/image-1.jpg",
    title: "Certificate of Accreditation",
    issuer: "Global Standarization And Accreditation Agency (GSAAA)",
  },
  {
    image: "/image-6.jpg",
    title: "Certificate of Registration",
    issuer: "Jas Global Certifications",
  },
  {
    image: "/image-7.jpg",
    title: "Accreditation Certificate",
    issuer: "London Academy Certification and Examination Board",
  },
  {
    image: "/image-2.jpg",
    title: "Award of Excellence",
    issuer: "LAPT (London Academy of Professional Training)",
  },
  {
    image: "/5.jpg",
    title: "Udyam Registration Certificate",
    issuer: "Ministry of Micro,Small and Medium Enterprices (MSME)",
  },
];

const LogoCarousel = () => {
  const [slidesToShow, setSlidesToShow] = useState(3);

  useEffect(() => {
    updateSlidesToShow();
    window.addEventListener("resize", updateSlidesToShow);
    return () => {
      window.removeEventListener("resize", updateSlidesToShow);
    };
  }, []);

  const updateSlidesToShow = () => {
    if (window.innerWidth < 768) {
      setSlidesToShow(1);
    } else if (window.innerWidth < 1024) {
      setSlidesToShow(2);
    } else {
      setSlidesToShow(3);
    }
  };

  return (
    <div
      style={{
        background: "#F8FFFE",
        padding: "50px 0",
        textAlign: "center",
        marginTop: "10px",
      }}
    >
      <Title level={2} style={{ marginBottom: "30px", color: "#333" }}>
        Internationally Certified By
      </Title>

      <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 20px" }}>
        <Carousel
          autoplay
          autoplaySpeed={1800}
          infinite
          dots={true}
          arrows
          nextArrow={<RightOutlined />}
          prevArrow={<LeftOutlined />}
          slidesToShow={slidesToShow}
          slidesToScroll={1}
          responsive={[
            { breakpoint: 1024, settings: { slidesToShow: 2 } },
            { breakpoint: 768, settings: { slidesToShow: 1 } },
          ]}
        >
          {certificates.map((certificate, index) => (
            <div
              key={index}
              style={{
                padding: "10px",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <Card
                style={{
                  height: "380px",
                  width: "100%",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
                bodyStyle={{
                  padding: "16px",
                  textAlign: "center",
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Image
                  src={certificate.image}
                  alt={certificate.title}
                  style={{
                    height: "250px",
                    objectFit: "cover",
                    marginBottom: "10px",
                  }}
                />

                <text
                  style={{
                    fontSize: "20px",
                    color: "#FFB800",
                    marginBottom: "6px",
                  }}
                >
                  {certificate.title}
                </text>
                <div
                  style={{
                    
                    color: "#006d75",
                    fontSize: "18px",
                    marginBottom: "6px",
                  }}
                >
                  {certificate.issuer}
                </div>
              </Card>
            </div>
          ))}
        </Carousel>
      </div>
    </div>
  );
};

export default LogoCarousel;
