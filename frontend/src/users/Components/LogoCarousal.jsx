import React from "react";
import { Carousel, Image, Typography } from "antd";

const { Title } = Typography;

const logos = [
  "/image-1.jpeg",
  "/image-2.jpeg",
  "/image-3.jpeg",
  "/image-4.jpeg",
  "/image-6.png",
  "/image-7.png",
  "/image-8.png",
];

const LogoCarousel = () => {
  return (
    <div style={{ background: "#F9F8FF", padding: "50px 0" , textAlign: "center" }}>
      <Title level={2} style={{ marginBottom: "30px", color: "#333" }}>
        Internationally Certified By
      </Title>

      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 20px" }}>
        <Carousel
          autoplay
          autoplaySpeed={800}
          infinite
          dots={false}
          arrows
          slidesToShow={5} 
          slidesToScroll={1}
          responsive={[
            {
              breakpoint: 1200,
              settings: { slidesToShow: 5, slidesToScroll: 1 },
            },
            {
              breakpoint: 1024,
              settings: { slidesToShow: 4, slidesToScroll: 1 },
            },
            {
              breakpoint: 768,
              settings: { slidesToShow: 3, slidesToScroll: 1 },
            },
            {
              breakpoint: 480,
              settings: { slidesToShow: 2, slidesToScroll: 1 },
            },
            {
              breakpoint: 320,
              settings: { slidesToShow: 1, slidesToScroll: 1 },
            },
          ]}
        >
          {logos.map((logo, index) => (
            <div
              key={index}
              style={{
                display: "flex",
                justifyContent: "center",
                padding: "10px",
              }}
            >
              <Image
                src={logo}
                alt={`Logo ${index + 1}`}
                style={{
                  width: "100px",
                  maxWidth: "100%",
                  height: "auto",
                  objectFit: "contain",
                  margin: "0 auto",
                }}
              />
            </div>
          ))}
        </Carousel>
      </div>
    </div>
  );
};

export default LogoCarousel;
