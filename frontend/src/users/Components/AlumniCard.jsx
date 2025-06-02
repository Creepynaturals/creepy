import { useState, useEffect, useRef } from "react";
import { useGetAlumniDetailsQuery } from "../../../../frontend/src/Slices/UserApi";
import { Spin, Empty, Carousel, Button, Typography } from "antd";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

const AlumniCard = () => {
  const { data: alumniData, isLoading, error } = useGetAlumniDetailsQuery();
  const alumniList = alumniData?.alumni || [];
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

    if (sectionRef.current) observer.observe(sectionRef.current);

    return () => {
      if (sectionRef.current) observer.unobserve(sectionRef.current);
    };
  }, []);

  const carouselSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 2,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 2500,
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 2,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
        },
      },
    ],
  };

  const handlePrev = () => carouselRef.current?.prev();
  const handleNext = () => carouselRef.current?.next();

  if (isLoading)
    return <Spin size="large" style={{ display: "block", margin: "auto" }} />;
  if (error || alumniList.length === 0)
    return <Empty description="No Alumni Found" />;

  return (
    <div
      ref={sectionRef}
      style={{
        width: "100%",
        padding: "40px 0",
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
        Our Successful Alumni
      </Title>

      <div
        style={{
          maxWidth: "1400px",
          margin: "0 auto",
          padding: "0 30px",
          position: "relative",
        }}
      >
        <style>
          {`
            .ant-carousel .slick-slide {
              padding: 0 12px;
            }

            .ant-carousel .slick-list {
              margin: 0 -12px;
            }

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

            @media (max-width: 768px) {
              .alumni-card {
                flex-direction: column !important;
                align-items: center !important;
                text-align: center !important;
              }

              .alumni-card img {
                width: 100% !important;
                height: auto !important;
              }

              .alumni-card-content {
                padding: 10px 0 !important;
              }
            }
          `}
        </style>

        <div
          className={`carousel-container ${isVisible ? "section-visible" : ""}`}
          style={{ padding: "0 10px" }}
        >
          <Carousel ref={carouselRef} {...carouselSettings}>
            {alumniList.map((alum, index) => (
              <div key={alum._id}>
                <div
                  className="review-card-animated alumni-card"
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    background: "#fff",
                    padding: "20px",
                    borderRadius: "12px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    animationDelay: `${0.1 + index * 0.1}s`,
                    gap: "20px",
                    minHeight: "auto",
                  }}
                >
                  <img
                    src={alum.image}
                    alt={alum.name}
                    style={{
                      width: "160px",
                      height: "160px",
                      objectFit: "cover",
                      borderRadius: "12px",
                      flexShrink: 0,
                    }}
                  />
                  <div className="alumni-card-content" style={{ flex: 1 }}>
                    <Title level={4} style={{ marginBottom: 8, fontSize: "18px" }}>
                      {alum.name}
                    </Title>
                    <Text style={{ fontSize: "16px" }}>{alum.description}</Text>
                  </div>
                </div>
              </div>
            ))}
          </Carousel>
        </div>

        <Button
          icon={<LeftOutlined />}
          onClick={handlePrev}
          style={{
            position: "absolute",
            left: "1px",
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 10,
            border: "none",
            background: "#fff",
            boxShadow: "0 2px 6px rgba(0, 0, 0, 0.15)",
            borderRadius: "50%",
            width: "35px",
            height: "35px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: isVisible ? 1 : 0,
            transition: "opacity 0.5s ease 1s",
          }}
        />

        <Button
          icon={<RightOutlined />}
          onClick={handleNext}
          style={{
            position: "absolute",
            right: "1px",
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 10,
            border: "none",
            background: "#fff",
            boxShadow: "0 2px 6px rgba(0, 0, 0, 0.15)",
            borderRadius: "50%",
            width: "35px",
            height: "35px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: isVisible ? 1 : 0,
            transition: "opacity 0.5s ease 1s",
          }}
        />
      </div>
    </div>
  );
};

export default AlumniCard;
