import { Typography, Card, Carousel, Button, Row, Col } from "antd";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import { useRef, useState, useEffect } from "react";

const { Title, Text } = Typography;

const reviews = [
  { title: "(4.9/5) for Soap Making", name: "Wulen Carter", role: "Client" },
  { title: "(4.9/5) for Haircare", name: "Jamie Watson", role: "Client" },
  { title: "(4.9/5) for Skincare", name: "Jamie Watson", role: "Client" },
  { title: "(4.9/5) for Hair Care", name: "Nean Keller", role: "Student" },
  { title: "(4.8/5) for Makeup", name: "Alice Brown", role: "Artist" },
  { title: "(4.7/5) for Wellness", name: "David Lee", role: "Client" },
];

const ReviewsSection = () => {
  const carouselRef = useRef(null);
  const [cardsPerSlide, setCardsPerSlide] = useState(4);
  const [arrowPosition, setArrowPosition] = useState("-50px");

  // Adjust layout based on screen size
  useEffect(() => {
    const updateLayout = () => {
      if (window.innerWidth >= 1200) {
        setCardsPerSlide(4);
        setArrowPosition("-50px");
      } else if (window.innerWidth >= 992) {
        setCardsPerSlide(3);
        setArrowPosition("-40px");
      } else if (window.innerWidth >= 768) {
        setCardsPerSlide(2);
        setArrowPosition("-30px");
      } else {
        setCardsPerSlide(1);
        setArrowPosition("-20px");
      }
    };

    updateLayout();
    window.addEventListener("resize", updateLayout);
    return () => window.removeEventListener("resize", updateLayout);
  }, []);

  // Generate slides
  const slides = [];
  for (let i = 0; i < reviews.length; i += cardsPerSlide) {
    slides.push(reviews.slice(i, i + cardsPerSlide));
  }

  return (
    <section
      style={{ padding: "50px 5%", textAlign: "center", background: "#F9F8FF" }}
    >
      <Title level={2}>Reviews & Ratings</Title>
      <Text style={{ fontSize: "16px", color: "#555" }}>
        Average client rating 4.8/5 ⭐
      </Text>

      <div
        style={{
          position: "relative",
          maxWidth: "90vw",
          width: "1100px",
          margin: "30px auto",
        }}
      >
        {/* Left Navigation Button */}
        <Button
          shape="circle"
          icon={<LeftOutlined />}
          style={{
            position: "absolute",
            left: arrowPosition,
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 10,
            background: "#fff",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
          }}
          onClick={() => carouselRef.current.prev()}
        />

        {/* Carousel */}
        <Carousel ref={carouselRef} dots={false}>
          {slides.map((slide, index) => (
            <div key={index}>
              <Row gutter={[16, 16]} justify="center">
                {slide.map((review, idx) => (
                  <Col key={idx} xs={24} sm={12} md={8} lg={6}>
                    <Card
                      style={{
                        height: "200px", // Fixed height
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
                        borderRadius: "10px",
                        padding: "20px",
                        textAlign: "left",
                        overflow: "hidden",
                      }}
                    >
                      <Text
                        strong
                        style={{
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        ⭐ {review.title}
                      </Text>
                      <p
                        style={{ margin: "10px 0", color: "#555", flexGrow: 1 }}
                      >
                        Lorem ipsum dolor sit amet, consectetur adipiscing
                        elit...
                      </p>
                      <div style={{ display: "flex", alignItems: "center" }}>
                        <img
                          src={`https://randomuser.me/api/portraits/men/${
                            idx + 1
                          }.jpg`}
                          alt={review.name}
                          style={{
                            width: "40px",
                            height: "40px",
                            borderRadius: "50%",
                            marginRight: "10px",
                          }}
                        />
                        <div>
                          <Text
                            strong
                            style={{
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {review.name}
                          </Text>
                          <br />
                          <Text type="secondary">{review.role}</Text>
                        </div>
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>
            </div>
          ))}
        </Carousel>

        {/* Right Navigation Button */}
        <Button
          shape="circle"
          icon={<RightOutlined />}
          style={{
            position: "absolute",
            right: arrowPosition,
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 10,
            background: "#fff",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
          }}
          onClick={() => carouselRef.current.next()}
        />
      </div>
    </section>
  );
};

export default ReviewsSection;
