import React, { useEffect, useState } from "react";
import { Typography, Image } from "antd";
import { CheckOutlined } from "@ant-design/icons";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";
import ReviewsSection from "../../../../frontend/src/users/Components/ReviewSection";
import LogoCarousel from "../../../../frontend/src/users/Components/LogoCarousal";
import BenefitsSection from "../../../../frontend/src/users/Components/BenefitsSection";
import { motion } from "framer-motion";

const About = () => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);

    const handleBeforeUnload = () => {
      setIsLoaded(false);
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.2,
      },
    },
  };
  const fadeInUp = {
    hidden: { opacity: 0, y: 60 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: -50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut",
      },
    },
  };

  const imageVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.7,
        delay: 0.3,
        ease: "easeOut",
      },
    },
  };

  const checkItemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: 0.5,
      },
    },
  };

  return (
    <>
      <Header />
      <div style={{ fontFamily: "Arial, sans-serif" }}>
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          style={{
            backgroundColor: "#006d75",
            height: "200px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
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
              About Us
            </Typography.Text>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.8 }}
          >
            <Typography.Title
              level={1}
              style={{ color: "#fff", margin: 0, fontSize: "32px" }}
            >
              Creepys Natural Care
            </Typography.Title>
          </motion.div>
        </motion.div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            padding: "50px",
            backgroundColor: "#fff",
            maxWidth: "1200px",
            margin: "0 auto",
          }}
        >
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={isLoaded ? "visible" : "hidden"}
            style={{
              flex: "1",
              minWidth: "300px",
              padding: "20px",
              textAlign: "start",
            }}
          >
            <motion.div variants={itemVariants}>
              <Typography.Text
                style={{
                  color: "#FFC107",
                  textTransform: "uppercase",
                  fontSize: "14px",
                  fontWeight: "bold",
                }}
              >
                About Us
              </Typography.Text>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Typography.Title level={2} style={{ margin: "10px 0" }}>
                Hi! I'm Kavitha Anand
              </Typography.Title>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Typography.Paragraph
                style={{ fontSize: "16px", color: "#555", lineHeight: "1.6" }}
              >
                Creepys Natural Care, is one of the leading herbal cosmetics
                products like hair care & skin care in Chennai, Tamil Nadu. We
                have hands-on experience in herbal products manufacturing. With
                this short period of time, we step into hundreds of attainments
                and gratification to our treasured customers.
              </Typography.Paragraph>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate={isLoaded ? "visible" : "hidden"}
              transition={{ delayChildren: 1.2, staggerChildren: 0.2 }}
            >
              <motion.div variants={checkItemVariants}>
                <Typography.Paragraph
                  style={{
                    fontSize: "16px",
                    color: "#333",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <CheckOutlined
                    style={{ color: "#FFC107", marginRight: "8px" }}
                  />
                  We don't teach you to be a recipe follower, we train you to be
                  an innovator.
                </Typography.Paragraph>
              </motion.div>

              <motion.div variants={checkItemVariants}>
                <Typography.Paragraph
                  style={{
                    fontSize: "16px",
                    color: "#333",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <CheckOutlined
                    style={{ color: "#FFC107", marginRight: "8px" }}
                  />
                  Life is full of beauty, one just has to notice it.
                </Typography.Paragraph>
              </motion.div>

              <motion.div variants={checkItemVariants}>
                <Typography.Paragraph
                  style={{
                    fontSize: "16px",
                    color: "#333",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <CheckOutlined
                    style={{ color: "#FFC107", marginRight: "8px" }}
                  />
                  Creepys Natural Care Academy (A Central Government of
                  Vocational Service)
                </Typography.Paragraph>
              </motion.div>

              <motion.div variants={checkItemVariants}>
                <Typography.Paragraph
                  style={{
                    fontSize: "16px",
                    color: "#333",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <CheckOutlined
                    style={{ color: "#FFC107", marginRight: "8px" }}
                  />
                  International Accreditation Global Partners LAPT - London
                  Academy of professional Training
                </Typography.Paragraph>
              </motion.div>

              <motion.div variants={checkItemVariants}>
                <Typography.Paragraph
                  style={{
                    fontSize: "16px",
                    color: "#333",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <CheckOutlined
                    style={{ color: "#FFC107", marginRight: "8px" }}
                  />
                  GSAAA - Global Standarization and Accreditation Agency
                </Typography.Paragraph>
              </motion.div>
            </motion.div>
          </motion.div>

          <motion.div
            variants={imageVariants}
            initial="hidden"
            animate={isLoaded ? "visible" : "hidden"}
            style={{
              flex: "1",
              minWidth: "300px",
              display: "flex",
              justifyContent: "center",
              padding: "20px",
            }}
          >
            <Image
              src="/about-us-01.png"
              alt="Kavitha Anand"
              style={{
                width: "100%",
                maxWidth: "450px",
                borderRadius: "5px",
                height: "auto",
              }}
            />
          </motion.div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 1 }}
      >
        <motion.section
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          style={{ marginTop: "10px" }}
        >
          <LogoCarousel />
        </motion.section>

        <motion.section
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          style={{ marginTop: "10px" }}
        >
          <BenefitsSection />
        </motion.section>

        <motion.section
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          style={{ marginTop: "10px" }}
        >
          <ReviewsSection />
        </motion.section>
        
        <CustomFooter />
      </motion.div>
    </>
  );
};

export default About;
