import { Row, Col, Typography, Button, Image, Spin, message } from "antd";
import { PlayCircleOutlined, ArrowRightOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useMediaQuery } from "react-responsive";
import { motion } from "framer-motion";
import { useGetUserHeroSectionQuery } from "../../../../frontend/src/Slices/UserApi";
const { Title, Text } = Typography;

const HeroSection = () => {
  const navigate = useNavigate();
  const isMobile = useMediaQuery({ maxWidth: 992 });

  const { data, isLoading, error } = useGetUserHeroSectionQuery();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  const listItemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  const buttonContainerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.8,
      },
    },
  };

  const buttonVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, type: "spring", stiffness: 100 },
    },
  };

  const imageVariants = {
    hidden: { opacity: 0, scale: 0.8, rotate: -5 },
    visible: {
      opacity: 1,
      scale: 1,
      rotate: 0,
      transition: {
        duration: 0.8,
        ease: "easeOut",
        delay: 0.3,
      },
    },
  };

  if (error) {
    message.error("Failed to load hero section data");
  }

  const heroData = data?.data || {};
  const title =
    heroData.title || "Start your Natural Skincare Business in any country";
  const highlightedWord = heroData.highlightedWord || "Skincare";
  const points = heroData.points || [
    "Build the business of your dreams",
    "Become an Organic Skincare Entrepreneur",
    "Create unique organic cosmetics",
    "Creepys Natural Care Academy (A Central Government affiliated Vocational Service)",
    "International Accreditation Global Partners LAPT - London Academy of professional Training",
    "GSAAA - Global Standarization and Accreditation Agency",
  ];
  const heroImage =
    heroData.heroImage ||
    "https://tunepath.com/creepy-website-demo/assets/image/hero/hero-image.png";
  const introVideoUrl =
    heroData.introVideoUrl || "https://www.youtube.com/watch?v=WS578vPSxBM";

  const titleParts = title.split(highlightedWord);
  const formattedTitle =
    titleParts.length > 1 ? (
      <>
        {titleParts[0]}
        <motion.span
          style={{ color: "#FFB800" }}
          initial={{ color: "#fff" }}
          animate={{ color: "#FFB800" }}
          transition={{ duration: 1.2, delay: 0.5 }}
        >
          {highlightedWord}
        </motion.span>
        {titleParts[1]}
      </>
    ) : (
      title
    );

  return (
    <motion.section
      initial={{ opacity: 0, y: -50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      style={{
        background: "#006d75",
        padding: isMobile ? "30px" : "80px",
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
      }}
    >
      <Row
        gutter={[24, 24]}
        align="middle"
        justify="center"
        style={{ maxWidth: "1200px", width: "100%" }}
      >
        <Col xs={24} md={12} style={{ textAlign: "left" }}>
          {isLoading ? (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                padding: "50px",
              }}
            >
              <Spin size="large" />
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              <motion.div
                variants={itemVariants}
                style={{
                  display: "flex",
                  justifyContent: "flex-start",
                  marginBottom: "15px",
                }}
              ></motion.div>

              <motion.div
                variants={itemVariants}
                style={{
                  color: "#fff",
                  fontWeight: "bold",
                  fontSize: "clamp(28px, 5vw, 50px)",
                  lineHeight: "1.2",
                }}
              >
                {formattedTitle}
              </motion.div>

              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                style={{ marginBottom: "20px" }}
              >
                {points.map((point, index) => (
                  <motion.div
                    key={index}
                    variants={listItemVariants}
                    custom={index}
                    style={{
                      fontSize: "clamp(14px, 2vw, 18px)",
                      color: "#ddd",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      marginBottom: "8px",
                    }}
                  >
                    <motion.span
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ delay: 0.8 + index * 0.1, duration: 0.4 }}
                    >
                      <ArrowRightOutlined
                        style={{ color: "#FFB800", fontSize: "18px" }}
                      />
                    </motion.span>
                    {point}
                  </motion.div>
                ))}
              </motion.div>
              <motion.div
                variants={buttonContainerVariants}
                initial="hidden"
                animate="visible"
                style={{
                  marginTop: "25px",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "15px",
                }}
              >
                <motion.div
                  variants={buttonVariants}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    type="primary"
                    size="large"
                    style={{
                      backgroundColor: "#FFB800",
                      borderColor: "#FFC107",
                      color: "#006d75",
                      padding: "12px 32px",
                      borderRadius: "30px",
                      fontSize: "clamp(16px, 2vw, 18px)",
                      transition: "all 0.3s ease-in-out",
                      flex: "1 1 auto",
                      minWidth: "160px",
                      cursor: "pointer",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#fff";
                      e.currentTarget.style.color = "#FFB800";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "#FFB800";
                      e.currentTarget.style.color = "#006d75";
                    }}
                    onClick={() => navigate("/login")}
                  >
                    Get Started
                  </Button>
                </motion.div>

                <motion.div
                  variants={buttonVariants}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    size="large"
                    style={{
                      color: "#fff",
                      fontSize: "clamp(16px, 2vw, 18px)",
                      padding: "12px 32px",
                      borderRadius: "30px",
                      transition: "all 0.3s ease-in-out",
                      backgroundColor: "transparent",
                      border: "2px solid #FFB800",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      flex: "1 1 auto",
                      minWidth: "160px",
                      cursor: "pointer",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#FFB800";
                      e.currentTarget.style.color = "#006d75";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "transparent";
                      e.currentTarget.style.color = "#fff";
                    }}
                    onClick={() => window.open(introVideoUrl, "_blank")}
                  >
                    <motion.span
                      animate={{
                        rotate: [0, 15, -15, 0],
                        scale: [1, 1.2, 1],
                      }}
                      transition={{
                        duration: 1.5,
                        delay: 1.5,
                        ease: "easeInOut",
                      }}
                    >
                      <PlayCircleOutlined
                        style={{
                          fontSize: "clamp(20px, 2.5vw, 28px)",
                        }}
                      />
                    </motion.span>
                    Watch Intro
                  </Button>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </Col>

        <Col
          xs={24}
          md={12}
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            marginTop: "20px",
          }}
        >
          <motion.div
            variants={imageVariants}
            initial="hidden"
            animate="visible"
            whileHover={{
              boxShadow: "0 0 15px rgba(255, 184, 0, 0.5)",
              scale: 1.02,
              transition: { duration: 0.3 },
            }}
            style={{
              width: "clamp(450px, 60vw, 600px)",
              aspectRatio: "1 / 1",
              borderRadius: "50%",
              overflow: "hidden",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "white",
            }}
          >
            {isLoading ? (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  padding: "50px",
                }}
              >
                <Spin size="large" />
              </div>
            ) : (
              <Image
                src={heroImage}
                width={"100%"}
                height={"100%"}
                style={{ objectFit: "cover" }}
                preview={false}
              />
            )}
          </motion.div>
        </Col>
      </Row>
    </motion.section>
  );
};

export default HeroSection;
