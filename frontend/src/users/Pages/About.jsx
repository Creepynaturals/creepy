import React, { useEffect, useState } from "react";
import { Typography, Image, Space, Button, Spin } from "antd";
import { CheckOutlined } from "@ant-design/icons";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";
import ReviewsSection from "../../../../frontend/src/users/Components/ReviewSection";
import LogoCarousel from "../../../../frontend/src/users/Components/LogoCarousal";
import BenefitsSection from "../../../../frontend/src/users/Components/BenefitsSection";
import { motion } from "framer-motion";
import { useGetUserAboutContentQuery } from "../../../../frontend/src/Slices/UserApi";

const About = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const {
    data: aboutContent,
    isLoading,
    error,
  } = useGetUserAboutContentQuery();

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

  const fadeInUp = {
    hidden: { opacity: 0, y: 60 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" },
    },
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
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
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.7,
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
        ease: "easeOut",
      },
    },
  };

  if (isLoading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <Typography.Title level={3}>Error loading content</Typography.Title>
        <Typography.Paragraph>
          Please refresh the page or try again later.
        </Typography.Paragraph>
      </div>
    );
  }

  const about = aboutContent?.data || {};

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
              {about.subtitle || "About Us"}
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
              {about.title || "Creepys Natural Care"}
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
                {about.subtitle || "About Us"}
              </Typography.Text>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Typography.Title level={2} style={{ margin: "10px 0" }}>
                Hi! I'm {about.founderName || "Kavitha Anand"}
              </Typography.Title>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Typography.Paragraph
                style={{ fontSize: "16px", color: "#555", lineHeight: "1.6" }}
              >
                {about.mainDescription ||
                  "Welcome to Creepy's Natural Care, a premier destination for hands-on herbal cosmetics formulation training. we offer hands-on training in natural cosmetic formulation — teaching people how to create safe, effective, and handmade skincare, haircare, and soap products from scratch."}
              </Typography.Paragraph>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate={isLoaded ? "visible" : "hidden"}
              transition={{ delayChildren: 1.2, staggerChildren: 0.2 }}
            >
              {about.checkpoints &&
                about.checkpoints.map((checkpoint, index) => (
                  <motion.div key={index} variants={checkItemVariants}>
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
                      {checkpoint.text}
                    </Typography.Paragraph>
                  </motion.div>
                ))}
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
              flexDirection: "column",
              alignItems: "center",
              padding: "20px",
            }}
          >
            <Image
              src={about.founderImage || "/about-us-01.png"}
              alt={about.founderName || "Kavitha Anand"}
              style={{
                width: "100%",
                maxWidth: "450px",
                borderRadius: "5px",
                height: "auto",
              }}
            />

            <Space size="middle" style={{ marginTop: "20px" }}>
              <Button
                type="default"
                href={
                  about.policyPdfUrl || "/Creepys Policies and Procedures.pdf"
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                View Policies
              </Button>
              <Button
                type="default"
                href={
                  about.founderProfilePdfUrl ||
                  "/Creepys Institutional & founder Profile.pdf"
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                View Founder Profile
              </Button>
            </Space>
          </motion.div>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            padding: "50px",
            maxWidth: "1200px",
            margin: "0 auto",
          }}
        >
          <motion.div
            variants={imageVariants}
            initial="hidden"
            animate={isLoaded ? "visible" : "hidden"}
            style={{
              flex: "1",
              minWidth: "300px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: "20px",
              order: { xs: 2, md: 1 },
            }}
          >
            <Image
              src={about.credentialsImage || "/about-us-01.png"}
              alt="Creepys Training"
              style={{
                width: "100%",
                maxWidth: "450px",
                borderRadius: "5px",
                height: "auto",
              }}
            />
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={isLoaded ? "visible" : "hidden"}
            style={{
              flex: "1",
              minWidth: "300px",
              padding: "20px",
              textAlign: "start",
              order: { xs: 1, md: 2 },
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
                {about.credentialsSubtitle || "Our Credentials"}
              </Typography.Text>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Typography.Title level={2} style={{ margin: "10px 0" }}>
                {about.credentialsTitle || "Certifications & Vision"}
              </Typography.Title>
            </motion.div>

            <motion.div variants={itemVariants}>
              <Typography.Paragraph
                style={{ fontSize: "16px", color: "#555", lineHeight: "1.6" }}
              >
                {about.credentialsDescription ||
                  "At Creepy's Natural Care, we maintain the highest standards of excellence through rigorous certifications and a clear vision for the future of natural beauty and wellness education."}
              </Typography.Paragraph>
            </motion.div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate={isLoaded ? "visible" : "hidden"}
              transition={{ delayChildren: 0.5, staggerChildren: 0.1 }}
            >
              {about.credentialsCheckpoints &&
                about.credentialsCheckpoints.map((checkpoint, index) => (
                  <motion.div key={index} variants={checkItemVariants}>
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
                      {checkpoint.text}
                    </Typography.Paragraph>
                  </motion.div>
                ))}
            </motion.div>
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
