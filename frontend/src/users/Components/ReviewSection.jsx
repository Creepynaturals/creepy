import { useState, useEffect, useRef } from "react";
import { useGetAllReviewsQuery } from "../../../../frontend/src/Slices/UserApi";
import { Spin, Empty, Carousel, Button, Typography } from "antd";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import ReviewCard from "../../../../frontend/src/users/Components/ReviewCard";
const { Title, Text } = Typography;
const ReviewsSection = () => {
  const { data, isLoading, error } = useGetAllReviewsQuery();
  const reviews = data?.review || [];
  const carouselRef = useRef();

  const carouselSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 3,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 2500,
    responsive: [
      {
        breakpoint: 1400,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };

  const handlePrev = () => {
    carouselRef.current?.prev();
  };

  const handleNext = () => {
    carouselRef.current?.next();
  };

  if (isLoading)
    return <Spin size="large" style={{ display: "block", margin: "auto" }} />;
  if (error) return <Empty description="No Reviews found" />;

  return (
    <div style={{ width: "100%", padding: "20px 0", background: "#F9F8FF",  textAlign: "center"  }}>
      <Title level={2} style={{ marginBottom: "30px", color: "#333" }}>
        Testimonials
      </Title>
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "0 50px",
          position: "relative",
        }}
      >
        <style>
          {`
            /* Override Ant Design Carousel styles to add gaps */
            .ant-carousel .slick-slide {
              padding: 0 12px;
            }
            
            /* Ensure the container has proper spacing */
            .ant-carousel .slick-list {
              margin: 0 -12px;
            }
            
            /* Responsive button positioning */
            @media (max-width: 768px) {
              .nav-button-container {
                top: calc(50% - 80px);
              }
            }
            
            /* Make sure buttons are visible on small screens */
            @media (max-width: 576px) {
              .carousel-container {
                padding: 0 10px !important;
              }
            }
          `}
        </style>

        <div className="carousel-container" style={{ padding: "0 10px" }}>
          <Carousel ref={carouselRef} {...carouselSettings}>
            {reviews.map((review) => (
              <div key={review._id}>
                <div style={{ padding: "10px" }}>
                  <ReviewCard reviewData={review} />
                </div>
              </div>
            ))}
          </Carousel>
        </div>

       
        <div
          className="nav-button-container"
          style={{
            position: "absolute",
            left: "10px",
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 10,
          }}
        >
          <Button
            icon={<LeftOutlined />}
            onClick={handlePrev}
            style={{
              border: "none",
              background: "#fff",
              boxShadow: "0 2px 6px rgba(0, 0, 0, 0.15)",
              borderRadius: "50%",
              width: "35px",
              height: "35px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          />
        </div>

        <div
          className="nav-button-container"
          style={{
            position: "absolute",
            right: "10px",
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 10,
          }}
        >
          <Button
            icon={<RightOutlined />}
            onClick={handleNext}
            style={{
              border: "none",
              background: "#fff",
              boxShadow: "0 2px 6px rgba(0, 0, 0, 0.15)",
              borderRadius: "50%",
              width: "35px",
              height: "35px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default ReviewsSection;
