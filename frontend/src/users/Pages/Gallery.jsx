import React, { useState } from "react";
import { Typography, Card, Row, Col, Button } from "antd";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";

const images = [
  "https://creepysnaturalcare.com/wp-content/uploads/2020/01/0ef8193c-b076-445f-b452-81a92321a690.jpg",
  "https://creepysnaturalcare.com/wp-content/uploads/2020/01/16df461d-93ad-4320-8a60-cb374143302c.jpg",
  "https://creepysnaturalcare.com/wp-content/uploads/2020/01/e8f65664-e76f-4dfd-ba68-268300385d4a.jpg",
  "https://creepysnaturalcare.com/wp-content/uploads/2020/01/62ab6312-f3cf-4f8b-b4ed-a27a540b1317.jpg",
  "https://creepysnaturalcare.com/wp-content/uploads/2020/01/6c11cf1a-4b66-47b9-9b3a-dc167d8ab3b7-e1706487835504.jpg",
  "https://tunepath.com/creepy-website-demo/my/gallery-2.jpg",
  "https://tunepath.com/creepy-website-demo/my/gallery-1.jpg",
  "https://tunepath.com/creepy-website-demo/my/gallery-6.jpg",
];

const Gallery = () => {
  const [displayedImages, setDisplayedImages] = useState(images);

  return (
    <>
      <Header />
      {/* Hero Section */}
      <div
        style={{
          backgroundColor: "#0B0B5C",
          height: "250px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "20px",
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

      {/* Image Grid Section */}
      <div
        style={{
          padding: "40px 10%",
          textAlign: "center",
          backgroundColor: "#f5f5f5",
        }}
      >
        <Row gutter={[16, 16]}>
          {displayedImages.map((img, index) => (
            <Col key={index} xs={24} sm={12} md={8} lg={6}>
              <Card
                hoverable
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
          }}
        >
          <Button
            type="primary"
            icon={
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/a/a5/Instagram_icon.png"
                alt="Instagram"
                style={{ width: 16, height: 16, marginRight: 6 }} // Smaller icon
              />
            }
            href="https://www.instagram.com/creepysnaturalcare"
            target="_blank"
            style={{
              backgroundColor: "#E4405F",
              border: "none",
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
