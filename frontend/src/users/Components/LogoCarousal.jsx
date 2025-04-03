import React, { useState, useEffect, useRef } from "react";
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
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    updateSlidesToShow();
    window.addEventListener("resize", updateSlidesToShow);
    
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
      window.removeEventListener("resize", updateSlidesToShow);
      if (sectionRef.current) observer.unobserve(sectionRef.current);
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

  const handleAfterChange = (current) => {
    setActiveSlide(current);
  };

  return (
    <div
      ref={sectionRef}
      style={{
        background: "#F8FFFE",
        padding: "50px 0",
        textAlign: "center",
        marginTop: "10px",
      }}
    >
      <Title 
        level={2} 
        style={{ 
          marginBottom: "30px", 
          color: "#333",
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? "translateY(0)" : "translateY(-20px)",
          transition: "opacity 0.8s ease, transform 0.8s ease"
        }}
      >
        Internationally Certified By
      </Title>

      <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "0 20px" }}>
        <style>
          {`
            @keyframes flipIn {
              from {
                opacity: 0;
                transform: perspective(400px) rotateY(90deg);
              }
              to {
                opacity: 1;
                transform: perspective(400px) rotateY(0deg);
              }
            }
            
            @keyframes fadeIn {
              from {
                opacity: 0;
              }
              to {
                opacity: 1;
              }
            }
            
            @keyframes shine {
              0% {
                background-position: -100px;
              }
              40%, 100% {
                background-position: 300px;
              }
            }
            
            .certificate-card {
              position: relative;
              overflow: hidden;
              transition: all 0.3s ease;
            }
            
            .certificate-card:hover {
              transform: translateY(-10px);
              box-shadow: 0 10px 20px rgba(0,0,0,0.15) !important;
            }
            
            .certificate-card::before {
              content: '';
              position: absolute;
              top: 0;
              left: -100px;
              width: 100px;
              height: 100%;
              background: linear-gradient(
                to right,
                rgba(255,255,255,0) 0%,
                rgba(255,255,255,0.3) 50%,
                rgba(255,255,255,0) 100%
              );
              transform: skewX(-25deg);
              z-index: 1;
              opacity: 0;
            }
            
            .certificate-card:hover::before {
              animation: shine 1.5s;
              opacity: 1;
            }
            
            .active-certificate {
              animation: flipIn 0.8s ease forwards;
            }
            
            .certificate-slide {
              opacity: 0;
              transform: perspective(400px) rotateY(90deg);
            }
            
            .section-visible .certificate-slide {
              animation: flipIn 0.8s ease forwards;
            }
            
            .title-text {
              font-size: 20px;
              color: #FFB800;
              margin-bottom: 6px;
              opacity: 0;
            }
            
            .issuer-text {
              color: #006d75;
              font-size: 18px;
              margin-bottom: 6px;
              opacity: 0;
            }
            
            .section-visible .title-text {
              animation: fadeIn 0.5s forwards;
            }
            
            .section-visible .issuer-text {
              animation: fadeIn 0.5s forwards;
            }
          `}
        </style>
        <div className={isVisible ? 'section-visible' : ''}>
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
            afterChange={handleAfterChange}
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
                  className={`certificate-card certificate-slide`}
                  style={{
                    height: "380px",
                    width: "100%",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    alignItems: "center",
                    animationDelay: `${0.2 + index * 0.15}s`,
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
                      transition: "transform 0.5s ease",
                    }}
                    preview={{
                      mask: <div style={{
                        background: "rgba(0,0,0,0.5)",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        color: "white"
                      }}>View</div>
                    }}
                  />

                  <h3
                    className="title-text"
                    style={{
                      animationDelay: `${0.6 + index * 0.15}s`,
                    }}
                  >
                    {certificate.title}
                  </h3>
                  <div
                    className="issuer-text"
                    style={{
                      animationDelay: `${0.8 + index * 0.15}s`,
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
    </div>
  );
};

export default LogoCarousel;