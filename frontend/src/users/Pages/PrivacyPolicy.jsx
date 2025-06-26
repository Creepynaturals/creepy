import React, { useState, useEffect } from "react";
import { Typography, Card, Button, Spin } from "antd";
import { motion } from "framer-motion";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";
import { CheckOutlined } from "@ant-design/icons";

const { Title, Text, Paragraph } = Typography;

const PrivacyPolicy = () => {
    const [isLoaded, setIsLoaded] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        setIsLoading(true);
        setIsLoaded(true);

        // Simulate API loading
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 500);

        const handleBeforeUnload = () => {
            setIsLoaded(false);
        };

        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => {
            clearTimeout(timer);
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
                <Title level={3}>Error loading content</Title>
                <Paragraph>
                    Please refresh the page or try again later.
                </Paragraph>
            </div>
        );
    }

    const policy = {
        subtitle: "Our Policies",
        title: "Privacy Policy",
        mainTitle: "Creepys Natural Care Privacy Policy",
        introduction: "At Creepys Natural Care, we are committed to protecting your privacy. This policy outlines how we collect, use, and safeguard your personal information.",
        sections: [
            {
                title: "Information Collection",
                content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> We collect personal information during the registration process including name, contact details, and payment information. We may collect images or videos during sessions for promotional purposes (with opt-out option).</>)
            },
            {
                title: "Use of Information",
                content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> To process your enrollment and provide course materials To communicate important course information For internal record keeping and quality improvement For promotional purposes (only if consent is given) </>)
            },
            {
                title: "Data Protection",
                content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> We implement appropriate security measures to protect your personal information. Payment transactions are processed through secure gateways. </>)
            },
            {
                title: "Intellectual Property",
                content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> All course materials provided are the intellectual property of Creepys Natural Care. Unauthorized reproduction or distribution is prohibited. </>)
            },
            {
                title: "Marketing and Media",
                content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> Images or videos captured during sessions may be used for promotional purposes. Students may opt out by informing the team in writing before the course starts. </>)
            },
            {
                title: "Changes to This Policy",
                content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> We may update this policy periodically. The current version will always be available on our website. </>)
            }
        ],
        contactTitle: "Contact Us",
        contactContent: (
            <>
                <><span style={{ color: "#FFC107" }}><CheckOutlined /></span> For any privacy-related concerns, please contact :<br /><br /></>
                <Text strong>Mrs. Kavitha Anand</Text><br />
                Mobile: +91-9042783187 (WhatsApp)<br />
                Phone: +91 8438988187 (Call)<br />
                Email: creepysnaturalcare2016@gmail.com<br />
                Website: www.creepysnaturalcare.com
            </>
        ),
        pdfUrl: "/Creepys Policies and Procedures.pdf"
    };

    return (
        <>
            <Header />
            <div style={{ fontFamily: "Arial, sans-serif" }}>
                {/* Hero Section */}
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
                        <Text
                            style={{
                                color: "#FFC107",
                                textTransform: "uppercase",
                                fontSize: "18px",
                                fontWeight: "bold",
                                letterSpacing: "1px",   
                            }}
                        >
                            {policy.subtitle}
                        </Text>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8, duration: 0.8 }}
                    >
                        <Title
                            level={1}
                            style={{ color: "#fff", margin: 0, fontSize: "32px" }}
                        >
                            {policy.title}
                        </Title>
                    </motion.div>
                </motion.div>

                {/* Main Content */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate={isLoaded ? "visible" : "hidden"}
                    style={{
                        maxWidth: "1200px",
                        margin: "0 auto",
                        padding: "40px 20px",
                    }}
                >
                    <motion.div variants={itemVariants}>
                        <motion.div variants={itemVariants}>
                            <Title level={2} style={{ color: "#006d75" }}>
                                {policy.mainTitle}
                            </Title>
                        </motion.div>

                        <motion.div variants={itemVariants}>
                            <Paragraph style={{ fontSize: "16px", lineHeight: "1.6" }}>
                                {policy.introduction}
                            </Paragraph>
                        </motion.div>

                        {policy.sections.map((section, index) => (
                            <motion.div
                                key={index}
                                variants={itemVariants}
                                style={{ marginTop: "24px" }}
                            >
                                <Title level={3} style={{ color: "#006d75" }}>
                                    {section.title}
                                </Title>
                                <Paragraph style={{ fontSize: "16px", lineHeight: "1.6" }}>
                                    {section.content}
                                </Paragraph>
                            </motion.div>
                        ))}

                        <motion.div variants={itemVariants} style={{ marginTop: "24px" }}>
                            <Title level={3} style={{ color: "#006d75" }}>
                                {policy.contactTitle}
                            </Title>
                            <Paragraph style={{ fontSize: "16px", lineHeight: "1.6" }}>
                                {policy.contactContent}
                            </Paragraph>
                        </motion.div>

                        {policy.pdfUrl && (
                            <motion.div
                                variants={itemVariants}
                                style={{ marginTop: "24px", textAlign: "center" }}
                            >
                                <Button
                                    type="primary"
                                    href={policy.pdfUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    size="large"
                                    style={{ background: "#006D75" }}
                                >
                                    Download Full Policy PDF
                                </Button>
                            </motion.div>
                        )}
                    </motion.div>
                </motion.div>
            </div>

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5, duration: 1 }}
            >
                <CustomFooter />
            </motion.div>
        </>
    );
};

export default PrivacyPolicy;