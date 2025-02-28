import React from "react";
import { Carousel } from "antd";

const logos = [
  "/brand-01.png",
  "/brand-02.png",
  "/brand-03.png",
  "/brand-04.png",
  "/brand-05.png",
  "/brand-06.png",
];

const LogoCarousel = () => {
  return (
    <div style={{background: "#F9F8FF", padding: "50px 0" }}>
      {" "}
      {/* Increased height */}
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 40px" }}>
        {" "}
        {/* Added left & right spacing */}
        <Carousel
          autoplay
          autoplaySpeed={2000}
          infinite
          dots={false}
          slidesToShow={5}
          slidesToScroll={1}
          centerMode={true} // Centers the active slide
          responsive={[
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
          ]}
        >
          {logos.map((logo, index) => (
            <div
              key={index}
              style={{ display: "flex", justifyContent: "center" }}
            >
              <img
                src={logo}
                alt={`Logo ${index + 1}`}
                style={{
                  width: "120px", // Increased logo size
                  height: "auto",
                  objectFit: "contain",
                  margin: "0 auto", // Centering the image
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
