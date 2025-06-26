import React, { useState, useEffect } from "react";
import { Typography, Card, Button, Spin } from "antd";
import { motion } from "framer-motion";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";
import { CheckOutlined } from "@ant-design/icons";

const { Title, Text, Paragraph } = Typography;

const TermsandCondition = () => {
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
        title: "Terms and Conditions",
        mainTitle: "Creepys Natural Care Terms and Conditions",
        introduction: "Please read these terms and conditions carefully before enrolling in our courses.",
        sections: [
            {
                title: "Admissions Policy",
                subsections: [
                    {
                        title: "Eligibility:",
                        content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> Open to individuals aged 18 and above. No prior experience required; basic interest in organic and natural products is sufficient. </>)
                    },
                    {
                        title: "Application Process:",
                        content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> Online and offline registration available. Seats allocated on a first-come, first-served basis due to limited capacity. Admission confirmation only upon receipt of full payment.</>)
                    }
                ]
            },
            {
                title: "Course Grading and Certification Policy",
                subsections: [
                    {
                        title: "Grading Criteria:",
                        content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> Practical Performance: 50% Attendance and Participation: 50%</>)
                    },
                    {
                        title: "Certification:",
                        content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> Students must complete all required sessions and meet the minimum passing criteria (70% overall) to receive a certificate. Certifications are issued at the end of the course and are internationally accredited.</>)
                    }
                ]
            },
            {
                title: "Attendance Policy",
                subsections: [
                    {
                        title: "Minimum Attendance:",
                        content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> Students must attend at least 90% of the scheduled sessions to qualify for certification.</>)
                    },
                    {
                        title: "Practical Classes:",
                        content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> Missed sessions may be made up in subsequent batches if seat availability permits (additional charges may apply).</>)
                    }
                ]
            },
            {
                title: "Conduct Policy",
                subsections: [
                    {
                        title: "Classroom Behavior:",
                        content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> Students are expected to maintain professionalism and respect for instructors and peers. Use of mobile phones during sessions is discouraged except for educational purposes.</>)
                    },
                    {
                        title: "Code of Ethics:",
                        content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> Plagiarism or misuse of proprietary formulations is strictly prohibited. Violation may result in course dismissal without refund.</>)
                    }
                ]
            },
            {
                title: "Intellectual Property Policy",
                subsections: [
                    {
                        title: "Ownership of Course Materials:",
                        content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> All course materials, formulations, and resources provided during the sessions are the intellectual property of Creepys Natural Care. Students may not reproduce or distribute materials without written consent.</>)
                    },
                    {
                        title: "Personal Use License:",
                        content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> Students are granted a license to use the formulations for personal or commercial purposes post-course.</>)
                    }
                ]
            },
            {
                title: "Safety and Hygiene Policy",
                subsections: [
                    {
                        title: "Lab Safety:",
                        content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> Protective gear (e.g., gloves, masks) must be worn during practical sessions. Equipment must be sanitized before and after use.</>)
                    },
                    {
                        title: "Product Safety:",
                        content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> All raw materials provided during sessions are lab-tested for quality.</>)
                    }
                ]
            },
            {
                title: "Feedback and Grievance Policy",
                subsections: [
                    {
                        title: "Feedback:",
                        content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> Students are encouraged to complete feedback forms at the end of each session.</>)
                    },
                    {
                        title: "Grievances:",
                        content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> Complaints or concerns can be addressed to the course coordinator. Issues will be resolved within 7 working days.</>)
                    }
                ]
            },
            {
                title: "Marketing and Media Policy",
                content: (<><span style={{ color: "#FFC107" }}><CheckOutlined /></span> Creepys Natural Care may capture images or videos during sessions for promotional purposes. Students may opt out by informing the team in writing before the course starts.</>)
            }
        ],
        contactTitle: "Contact Information",
        contactContent: (
            <>
                <><span style={{ color: "#FFC107" }}><CheckOutlined /></span> For any questions regarding our terms and conditions, please contact :<br /><br /></>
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

                                {section.subsections ? (
                                    section.subsections.map((subsection, subIndex) => (
                                        <div key={subIndex} style={{ marginTop: "16px" }}>
                                            <Title level={4} style={{ color: "#006d75" }}>
                                                {subsection.title}
                                            </Title>
                                            <Paragraph style={{ fontSize: "16px", lineHeight: "1.6" }}>
                                                {subsection.content}
                                            </Paragraph>
                                        </div>
                                    ))
                                ) : (
                                    <Paragraph style={{ fontSize: "16px", lineHeight: "1.6" }}>
                                        {section.content}
                                    </Paragraph>
                                )}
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

export default TermsandCondition;