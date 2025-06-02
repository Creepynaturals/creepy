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
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);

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
    <div
      ref={sectionRef}
      style={{
        width: "100%",
        padding: "20px 0",
        background: "#F8FFFE",
        textAlign: "center",
      }}
    >
      <Title
        level={2}
        style={{
          marginBottom: "30px",
          color: "#333",
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? "translateY(0)" : "translateY(-20px)",
          transition: "opacity 0.8s ease, transform 0.8s ease",
        }}
      >
        Testimonials
      </Title>
      <div
        style={{
          maxWidth: "1400px",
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
            
            /* Animation for review cards */
            @keyframes dropIn {
              0% {
                opacity: 0;
                transform: translateY(-100px);
              }
              70% {
                transform: translateY(10px);
              }
              100% {
                opacity: 1;
                transform: translateY(0);
              }
            }
            
            .review-card-animated {
              opacity: 0;
              transform: translateY(-100px);
            }
            
            .section-visible .review-card-animated {
              animation: dropIn 1s forwards;
            }
          `}
        </style>

        <div
          className={`carousel-container ${isVisible ? "section-visible" : ""}`}
          style={{ padding: "0 10px" }}
        >
          <Carousel ref={carouselRef} {...carouselSettings}>
            {reviews.map((review, index) => (
              <div key={review._id}>
                <div
                  className="review-card-animated"
                  style={{
                    padding: "10px",
                    animationDelay: `${0.1 + index * 0.1}s`,
                  }}
                >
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
            opacity: isVisible ? 1 : 0,
            transition: "opacity 0.5s ease 1s",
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
            opacity: isVisible ? 1 : 0,
            transition: "opacity 0.5s ease 1s",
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
