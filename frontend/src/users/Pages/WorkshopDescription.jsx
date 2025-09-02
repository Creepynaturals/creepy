import React, { useState } from "react";
import {
    Typography,
    Row,
    Col,
    Button,
    Spin,
    message,
    Empty,
    Image,
    Tabs,
    Card,
    List,
    Divider,
    Tag,
    Collapse,
    Rate,
    Progress,
    Avatar,
    Space,
} from "antd";
import {
    PlayCircleOutlined,
    FilePdfOutlined,
    CheckCircleOutlined,
    LockOutlined,
    ShoppingCartOutlined,
    ClockCircleOutlined,
    BookOutlined,
    TeamOutlined,
    TrophyOutlined,
    BulbOutlined,
    StarFilled,
    ArrowLeftOutlined,
    PayCircleOutlined
} from "@ant-design/icons";
import { useParams, useNavigate } from "react-router-dom";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";
import {
    useAddToCartMutation,
    useGetCourseByIdQuery,
    useGetAllWorkshopsQuery,
    useGetWorkshopByIdQuery
} from "../../../../frontend/src/Slices/UserApi";
import WorkShopPayment from "../Components/WorkshopPayment";
import { motion } from "framer-motion";

const { TabPane } = Tabs;
const { Panel } = Collapse;



const WorkshopDescription = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("1");
    const { data: Courses } = useGetAllWorkshopsQuery();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [paidWorkshop, setPaidWorkshop] = useState([]);

    const {
        data: courseData,
        isLoading: courseLoading,
        error: courseError,
    } = useGetWorkshopByIdQuery(id);

    const course = courseData?.course || {};

    const handleConfirmPayment = (course) => {
        setIsModalOpen(true)
        setPaidWorkshop(course)
    };

    const fadeIn = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: 0.6 } },
    };

    const slideUp = {
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
    };

    const openPdfInNewWindow = (pdfUrl) => {
        const newWindow = window.open("", "_blank", "width=800,height=600");
        if (newWindow) {
            newWindow.document.write(`
        <html>
          <head>
            <title>View PDF</title>
            <style>
              body {
                margin: 0;
                background: #f4f4f4;
                text-align: center;
              }
              iframe {
                width: 100vw;
                height: 100vh;
                border: none;
              }
            </style>
          </head>
          <body>
            <iframe 
              src="https://docs.google.com/gview?url=${pdfUrl}&embedded=true" 
              allow="fullscreen"
            ></iframe>
            <script>
              document.addEventListener('contextmenu', event => event.preventDefault());
              document.addEventListener('keydown', event => {
                if (event.ctrlKey && (event.key === 's' || event.key === 'p')) {
                  event.preventDefault();
                }
              });
            </script>
          </body>
        </html>
      `);
        }
    };

    if (courseLoading) {
        return (
            <>
                <Header />
                <div
                    style={{
                        height: "70vh",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                    }}
                >
                    <Spin size="large" />
                </div>
                <CustomFooter />
            </>
        );
    }

    if (courseError || !course) {
        return (
            <>
                <Header />
                <div
                    style={{
                        height: "70vh",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                    }}
                >
                    <Empty description="Course not found" />
                </div>
                <CustomFooter />
            </>
        );
    }

    return (
        <>
            <Header />
            <div style={{ fontFamily: "Arial, sans-serif" }}>
                {/* Hero Section */}
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={fadeIn}
                    style={{
                        backgroundColor: "#f0f8ff",
                        padding: "40px 0",
                        borderBottom: "1px solid #e8e8e8",
                        position: "relative",
                    }}
                >
                    {/* Add this back button */}
                    <Button
                        type="text"
                        icon={<ArrowLeftOutlined />}
                        onClick={() => navigate(-1)}
                        style={{
                            position: "absolute",
                            top: "20px",
                            left: "30px",
                            zIndex: 1,
                        }}
                    >
                        Back
                    </Button>
                    <div
                        style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 20px" }}
                    >
                        <Row gutter={[40, 40]} align="middle">
                            <Col xs={24} md={14}>
                                <motion.div variants={slideUp}>
                                    <Typography.Title
                                        level={1}
                                        style={{ color: "#006d75", marginBottom: "10px" }}
                                    >
                                        {course.course_title || "Course Title"}
                                    </Typography.Title>

                                    <Typography.Paragraph
                                        style={{
                                            fontSize: "16px",
                                            color: "#666",
                                            marginBottom: "20px",
                                        }}
                                    >
                                        {course.course_description || "No description available"}
                                    </Typography.Paragraph>

                                    <Space size={[0, 8]} wrap style={{ marginBottom: "20px" }}>
                                        <Tag
                                            color="#006d75"
                                            style={{ fontSize: "14px", padding: "5px 10px" }}
                                        >
                                            {course.category?.name || "General"}
                                        </Tag>
                                        {course.price < 1000 && (
                                            <Tag
                                                color="#faad14"
                                                style={{ fontSize: "14px", padding: "5px 10px" }}
                                            >
                                                Bestseller
                                            </Tag>
                                        )}
                                        <Tag
                                            color="#52c41a"
                                            style={{ fontSize: "14px", padding: "5px 10px" }}
                                        >
                                            Updated Recently
                                        </Tag>
                                    </Space>

                                    <Space size="middle">
                                        <Typography.Text style={{ color: "#666" }}>
                                            <ClockCircleOutlined /> {course.course_duration || 0}{" "}
                                            Mins
                                        </Typography.Text>
                                        <Typography.Text style={{ color: "#666" }}>
                                            <BookOutlined /> {course.lessons?.length || 0} lessons
                                        </Typography.Text>
                                        <Typography.Text style={{ color: "#666" }}>
                                            <BulbOutlined /> All levels
                                        </Typography.Text>
                                    </Space>
                                </motion.div>
                            </Col>
                            <Col xs={24} md={10}>
                                <motion.div variants={slideUp}>
                                    <Card
                                        style={{
                                            borderRadius: "10px",
                                            overflow: "hidden",
                                            boxShadow: "0 10px 20px rgba(0,0,0,0.1)",
                                        }}
                                        bodyStyle={{ padding: 0 }}
                                    >
                                        <Image
                                            alt={course.course_title}
                                            src={
                                                course.course_image ||
                                                "https://via.placeholder.com/800x450"
                                            }
                                            style={{
                                                width: "100%",
                                                objectFit: "contain",
                                            }}
                                            preview={false}
                                        />
                                        <div style={{ padding: "20px" }}>
                                            <Typography.Title
                                                level={2}
                                                style={{ color: "#006d75", marginBottom: "15px" }}
                                            >
                                                ₹{course.price || 0}
                                            </Typography.Title>
                                            <Button
                                                type="primary"
                                                icon={<PayCircleOutlined />}
                                                style={{
                                                    backgroundColor: "#006d75",
                                                    color: "white",
                                                    border: "none",
                                                    borderRadius: "18px",
                                                    marginBottom: '10px'
                                                }}
                                                block
                                                onClick={() => handleConfirmPayment(course)}
                                            >
                                                Confirm Payment
                                            </Button>

                                            <Space direction="vertical" style={{ width: "100%" }}>

                                                <Typography.Title
                                                    level={5}
                                                    style={{ marginBottom: "10px" }}
                                                >
                                                    This workshop includes:
                                                </Typography.Title>

                                                <List
                                                    itemLayout="horizontal"
                                                    dataSource={[
                                                        {
                                                            icon: <ClockCircleOutlined />,
                                                            text: `${course.course_duration || 0
                                                                } Mins on-demand video`,
                                                        },
                                                        {
                                                            icon: <BookOutlined />,
                                                            text: `${course.lessons?.length || 0} lessons`,
                                                        },
                                                        {
                                                            icon: <TrophyOutlined />,
                                                            text: "Certificate of completion",
                                                        },
                                                        {
                                                            icon: <TeamOutlined />,
                                                            text: "Full lifetime access",
                                                        },
                                                    ]}
                                                    renderItem={(item) => (
                                                        <List.Item
                                                            style={{ padding: "5px 0", border: "none" }}
                                                        >
                                                            <Typography.Text style={{ color: "#666" }}>
                                                                {item.icon}{" "}
                                                                <span style={{ marginLeft: "10px" }}>
                                                                    {item.text}
                                                                </span>
                                                            </Typography.Text>
                                                        </List.Item>
                                                    )}
                                                />
                                            </Space>
                                        </div>
                                    </Card>
                                </motion.div>
                            </Col>
                        </Row>
                    </div>
                </motion.div>

                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={fadeIn}
                    style={{ maxWidth: "1200px", margin: "0 auto", padding: "40px 20px" }}
                >
                    <Tabs
                        activeKey={activeTab}
                        onChange={setActiveTab}
                        size="large"
                        style={{ marginBottom: "30px" }}
                        tabBarStyle={{
                            fontWeight: "bold",
                            borderBottom: "2px solid #f0f0f0",
                        }}
                    >
                        <TabPane tab="Overview" key="1" style={{ padding: "20px 0" }}>
                            <Row gutter={[40, 40]}>
                                <Col xs={24} lg={16}>
                                    <motion.div variants={slideUp}>
                                        <Typography.Title
                                            level={3}
                                            style={{ marginBottom: "20px" }}
                                        >
                                            What you'll learn
                                        </Typography.Title>

                                        <Row gutter={[20, 20]}>
                                            <Col xs={24} sm={12}>
                                                <List
                                                    itemLayout="horizontal"
                                                    dataSource={[
                                                        "Master the fundamentals of the subject",
                                                        "Apply concepts and create your own products",
                                                        "Build practical skills through hands-on exercises",
                                                        "Cover deeper topics of the subject",
                                                    ]}
                                                    renderItem={(item) => (
                                                        <List.Item
                                                            style={{ padding: "8px 0", border: "none" }}
                                                        >
                                                            <Typography.Text>
                                                                <CheckCircleOutlined
                                                                    style={{
                                                                        color: "#52c41a",
                                                                        marginRight: "10px",
                                                                    }}
                                                                />
                                                                {item}
                                                            </Typography.Text>
                                                        </List.Item>
                                                    )}
                                                />
                                            </Col>
                                            <Col xs={24} sm={12}>
                                                <List
                                                    itemLayout="horizontal"
                                                    dataSource={[
                                                        `Gain expertise in ${course.category?.name || "this field"
                                                        }`,
                                                        "Understand best practices and methodologies",
                                                        "Prepare for certification examinations",
                                                        "Get trained by professional",
                                                    ]}
                                                    renderItem={(item) => (
                                                        <List.Item
                                                            style={{ padding: "8px 0", border: "none" }}
                                                        >
                                                            <Typography.Text>
                                                                <CheckCircleOutlined
                                                                    style={{
                                                                        color: "#52c41a",
                                                                        marginRight: "10px",
                                                                    }}
                                                                />
                                                                {item}
                                                            </Typography.Text>
                                                        </List.Item>
                                                    )}
                                                />
                                            </Col>
                                        </Row>

                                        <Divider style={{ margin: "30px 0" }} />

                                        <Typography.Title
                                            level={3}
                                            style={{ marginBottom: "20px" }}
                                        >
                                            Description
                                        </Typography.Title>

                                        <Typography.Paragraph
                                            style={{ fontSize: "16px", lineHeight: "1.6" }}
                                        >
                                            {course.course_description ||
                                                `This comprehensive course is designed to provide you with a deep understanding of the subject matter. 
                        Whether you're a beginner or looking to enhance your existing knowledge, this course offers a structured 
                        learning path that will help you achieve your goals.
                        
                        The curriculum is carefully crafted to ensure that you not only grasp theoretical concepts but also gain 
                        practical skills that are immediately applicable in real-world scenarios.`}
                                        </Typography.Paragraph>

                                        {course.category?.description && (
                                            <Typography.Paragraph
                                                style={{ fontSize: "16px", lineHeight: "1.6" }}
                                            >
                                                <strong>About {course.category.name}:</strong>{" "}
                                                {course.category.description}
                                            </Typography.Paragraph>
                                        )}

                                        <Divider style={{ margin: "30px 0" }} />

                                        <Typography.Title
                                            level={3}
                                            style={{ marginBottom: "20px" }}
                                        >
                                            Requirements
                                        </Typography.Title>

                                        <List
                                            itemLayout="horizontal"
                                            dataSource={[
                                                "Access to a computer with internet connection",
                                                "Desire to learn and practice regularly",
                                                "No prior advanced knowledge required - suitable for beginners",
                                            ]}
                                            renderItem={(item) => (
                                                <List.Item style={{ padding: "8px 0", border: "none" }}>
                                                    <Typography.Text>
                                                        <span
                                                            style={{ color: "#1890ff", marginRight: "10px" }}
                                                        >
                                                            •
                                                        </span>
                                                        {item}
                                                    </Typography.Text>
                                                </List.Item>
                                            )}
                                        />
                                    </motion.div>
                                </Col>
                                <Col xs={24} lg={8}>
                                    <motion.div variants={slideUp}>
                                        <Card
                                            title="Instructor"
                                            style={{ borderRadius: "10px", marginBottom: "30px" }}
                                            headStyle={{ backgroundColor: "#f9f9f9" }}
                                        >
                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    marginBottom: "15px",
                                                }}
                                            >
                                                <Avatar
                                                    size={64}
                                                    src="https://via.placeholder.com/800x450"
                                                    style={{ marginRight: "15px" }}
                                                />
                                                <div>
                                                    <Typography.Title
                                                        level={5}
                                                        style={{ margin: "0 0 5px 0" }}
                                                    >
                                                        Kavitha Anand
                                                    </Typography.Title>
                                                    <Typography.Text type="secondary">
                                                        Expert Instructor
                                                    </Typography.Text>
                                                </div>
                                            </div>

                                            <Typography.Paragraph
                                                style={{ margin: "15px 0" }}
                                            ></Typography.Paragraph>
                                            <Typography.Paragraph style={{ margin: "5px 0" }}>
                                                <TeamOutlined style={{ marginRight: "5px" }} /> 15,432
                                                Students
                                            </Typography.Paragraph>
                                            <Typography.Paragraph style={{ margin: "5px 0" }}>
                                                <BookOutlined style={{ marginRight: "5px" }} />
                                                {Courses?.courses?.length ?? 0} Courses
                                            </Typography.Paragraph>
                                            <Typography.Paragraph style={{ margin: "15px 0" }}>
                                                Kavitha Anand has over 10 years of experience in the
                                                field and has helped thousands of students master
                                                concepts through clear, practical instruction.
                                            </Typography.Paragraph>
                                        </Card>
                                    </motion.div>
                                </Col>
                            </Row>
                        </TabPane>

                        <TabPane tab="Course Content" key="2" style={{ padding: "20px 0" }}>
                            <motion.div variants={slideUp}>
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        marginBottom: "20px",
                                    }}
                                >
                                    <Typography.Title level={4}>Course Content</Typography.Title>
                                    <Typography.Text>
                                        {course.lessons?.length || 0} lessons •{" "}
                                        {course.course_duration || 0} Mins total
                                    </Typography.Text>
                                </div>

                                {course.lessons && course.lessons.length > 0 ? (
                                    <Collapse defaultActiveKey={["1"]} expandIconPosition="right">
                                        <Panel
                                            header={
                                                <div>
                                                    <Typography.Title level={5} style={{ margin: 0 }}>
                                                        Course Lessons
                                                    </Typography.Title>
                                                    <Typography.Text type="secondary">
                                                        {course.lessons.length} lessons • {course.course_duration} Mins
                                                    </Typography.Text>
                                                </div>
                                            }
                                            key="1"
                                        >
                                            <List
                                                itemLayout="vertical"
                                                dataSource={[
                                                    ...course.lessons,
                                                    ...(course.course_pdf?.length > 0
                                                        ? [{ isPdf: true, pdfUrl: course.course_pdf[0], title: "Download PDF" }]
                                                        : []),
                                                ]}
                                                renderItem={(item) => {
                                                    if (item.isPdf) {
                                                        return (
                                                            <List.Item style={{ padding: "10px 0" }}>
                                                                <FilePdfOutlined
                                                                    style={{ fontSize: "18px", marginRight: "10px", color: "#ff4d4f" }}
                                                                />
                                                                <Typography.Text
                                                                    style={{ marginLeft: "10px", color: "#1890ff", cursor: "pointer" }}
                                                                    onClick={() => window.open(item.pdfUrl, "_blank")}
                                                                >
                                                                    {item.title}
                                                                </Typography.Text>
                                                            </List.Item>
                                                        );
                                                    }
                                                    return (
                                                        <List.Item
                                                            style={{
                                                                padding: "10px 0",
                                                                display: "flex",
                                                                flexDirection: "column",
                                                            }}
                                                        >
                                                            <Typography.Text
                                                                style={{ marginBottom: "10px", fontWeight: 500 }}
                                                            >
                                                                {item.title}
                                                            </Typography.Text>

                                                            {item.video_url && item.video_url.length > 0 ? (
                                                                item.video_url.map((video, idx) => (
                                                                    <video
                                                                        key={idx}
                                                                        controls
                                                                        style={{
                                                                            width: "100%",          // make it span full width of parent
                                                                            height: "100%",         // adapt height to container
                                                                            maxHeight: "300px",     // keep a limit if you want fixed height
                                                                            objectFit: "cover",     // ensures video covers the box nicely
                                                                            borderRadius: "8px",
                                                                            boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                                                                            marginBottom: "15px",
                                                                        }}
                                                                    >
                                                                        <source src={`https://${video}`} type="video/mp4" />
                                                                        Your browser does not support the video tag.
                                                                    </video>

                                                                ))
                                                            ) : (
                                                                <Typography.Text type="secondary">No videos available</Typography.Text>
                                                            )}
                                                        </List.Item>
                                                    );

                                                }}
                                            />

                                        </Panel>

                                    </Collapse>
                                ) : (
                                    <Empty description="No lessons available" />
                                )}
                            </motion.div>
                        </TabPane>
                    </Tabs>
                </motion.div>
            </div>
            <WorkShopPayment
                isModalOpen={isModalOpen}
                closeModal={() => setIsModalOpen(false)}
                item={paidWorkshop}
            />
            <CustomFooter />
        </>
    );
};

export default WorkshopDescription;
