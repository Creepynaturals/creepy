import React, { useState, useEffect } from "react";
import { Typography, Card, Row, Col, Button } from "antd";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";

const images = [
  "https://tunepath.com/creepy-website-demo/my/gallery-3.jpg",
  "https://tunepath.com/creepy-website-demo/my/gallery-4.jpg",
  "https://tunepath.com/creepy-website-demo/my/gallery-5.jpg",
  "https://tunepath.com/creepy-website-demo/my/gallery-7.jpg",
  "https://tunepath.com/creepy-website-demo/my/gallery-5.jpg",
  "https://tunepath.com/creepy-website-demo/my/gallery-2.jpg",
  "https://tunepath.com/creepy-website-demo/my/gallery-1.jpg",
  "https://tunepath.com/creepy-website-demo/my/gallery-6.jpg",
];

const Gallery = () => {
  const [displayedImages, setDisplayedImages] = useState(images);
  const [loaded, setLoaded] = useState(false);

  // Set loaded to true after component mounts
  useEffect(() => {
    setLoaded(true);
  }, []);

  return (
    <>
      <Header />
      {/* Hero Section with Animation */}
      <div
        style={{
          backgroundColor: "#006d75",
          height: "250px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "20px",
          opacity: loaded ? 1 : 0,
          transform: `translateY(${loaded ? 0 : -50}px)`,
          transition: "opacity 0.8s ease-out, transform 0.8s ease-out",
        }}
      >
        <Typography.Text
          style={{
            color: "#FFC107",
            textTransform: "uppercase",
            fontSize: "18px",
            fontWeight: "bold",
            letterSpacing: "1px",
          }}
        >
          Our Gallery
        </Typography.Text>

        <Typography.Title
          level={1}
          style={{
            color: "#fff",
            margin: "10px 0",
            fontSize: "36px",
            fontWeight: "bold",
          }}
        >
          Resources and Insights
        </Typography.Title>
      </div>

      {/* Image Grid Section with Staggered Animation */}
      <div
        style={{
          padding: "40px 10%",
          textAlign: "center",
          backgroundColor: "#f5f5f5",
        }}
      >
        <Row gutter={[16, 16]}>
          {displayedImages.map((img, index) => (
            <Col
              key={index}
              xs={24}
              sm={12}
              md={8}
              lg={6}
              style={{
                opacity: loaded ? 1 : 0,
                transform: `translateY(${loaded ? 0 : 50}px)`,
                transition: `opacity 0.8s ease-out ${
                  index * 0.1
                }s, transform 0.8s ease-out ${index * 0.1}s`,
              }}
            >
              <Card
                className="card"
                cover={
                  <img
                    alt="Gallery"
                    src={img}
                    style={{
                      width: "100%",
                      height: "250px",
                      objectFit: "cover",
                      transition: "transform 0.3s ease-in-out",
                    }}
                    onMouseOver={(e) =>
                      (e.currentTarget.style.transform = "scale(1.05)")
                    }
                    onMouseOut={(e) =>
                      (e.currentTarget.style.transform = "scale(1)")
                    }
                  />
                }
                bordered={false}
                bodyStyle={{ padding: 0 }}
                style={{
                  boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
                  borderRadius: "10px",
                  overflow: "hidden",
                }}
              />
            </Col>
          ))}
        </Row>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginTop: "20px",
            opacity: loaded ? 1 : 0,
            transform: `translateY(${loaded ? 0 : 30}px)`,
            transition: "opacity 1s ease-out 0.7s, transform 1s ease-out 0.7s",
          }}
        >
          <Button
            type="primary"
            icon={
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/a/a5/Instagram_icon.png"
                alt="Instagram"
                style={{ width: 16, height: 16, marginRight: 6 }}
              />
            }
            href="https://www.instagram.com/creepysnaturalcare"
            target="_blank"
            style={{
              backgroundColor: "#E4405F",
              borderRadius: "18px",
              color: "#fff",
              fontWeight: "bold",
              display: "flex",
              alignItems: "center",
              width: "180px",
              padding: "6px 12px",
              fontSize: "14px",
              justifyContent: "center",
            }}
          >
            Follow Us
          </Button>
        </div>
      </div>

      <CustomFooter />
    </>
  );
};

export default Gallery;
