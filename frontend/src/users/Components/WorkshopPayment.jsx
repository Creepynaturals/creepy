import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Modal, Button, Typography, Row, Col, Image, message, Spin, Form, Input, Result, Space } from "antd";
import { WhatsAppOutlined, TeamOutlined, VideoCameraOutlined, CheckCircleOutlined } from "@ant-design/icons";
import { useCreateWorkshopPaymentMutation, useVerifyWorkshopPaymentMutation } from "../../../../frontend/src/Slices/UserApi";

const WorkShopPayment = ({ isModalOpen, closeModal, item }) => {
    const [loading, setLoading] = useState(false);
    const [showThankYou, setShowThankYou] = useState(false);
    const [workshopLinks, setWorkshopLinks] = useState(null);
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const userInfo = useSelector((state) => state.userAuth.userInfo);
    const [createPayment] = useCreateWorkshopPaymentMutation();
    const [verifyWorkshop] = useVerifyWorkshopPaymentMutation();

    const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;

    const WHATSAPP_GROUP_LINK = import.meta.env.VITE_WHATSAPP_GROUP_LINK;
    const COMMUNITY_LINK = import.meta.env.VITE_COMMUNITY_LINK;
    const ZOOM_MEETING_LINK = import.meta.env.VITE_ZOOM_MEETING_LINK;

    const handlePayment = async () => {
        setLoading(true);

        try {
            let guestDetails = null;
            if (!userInfo) {
                try {
                    const values = await form.validateFields();
                    guestDetails = {
                        name: values.name,
                        email: values.email,
                        phone: values.phone
                    };
                } catch (error) {
                    setLoading(false);
                    message.error("Please fill in all required fields");
                    return;
                }
            }

            // Create payment order
            const paymentData = {
                amount: item.price,
                currency: "INR",
                courseId: item._id,
                ...(guestDetails && { guestDetails })
            };

            const response = await createPayment(paymentData).unwrap();

            const razorpayOrderId = response.purchase?.payment?.razorpayOrderId;
            const purchaseId = response.purchase?._id;

            if (!razorpayOrderId || !purchaseId) {
                message.error("Failed to initiate payment.");
                setLoading(false);
                return;
            }

            // Configure Razorpay options
            const options = {
                key: razorpayKey,
                amount: item.price * 100, // Amount in paisa
                currency: "INR",
                name: "Creepys Natural Care",
                description: `Payment for ${item.course_title}`,
                order_id: razorpayOrderId,
                handler: async function (paymentResponse) {
                    // Show verification overlay
                    const overlay = document.createElement("div");
                    overlay.setAttribute("id", "verifying-overlay");
                    overlay.style.cssText = `
                        position: fixed;
                        top: 0;
                        left: 0;
                        width: 100vw;
                        height: 100vh;
                        background: rgba(0,0,0,0.7);
                        color: white;
                        font-size: 20px;
                        font-weight: bold;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        z-index: 9999;
                    `;
                    overlay.innerText = "Verifying payment... Please don't close or refresh.";
                    document.body.appendChild(overlay);

                    // Prevent page refresh during verification
                    window.onbeforeunload = () => "Please wait while we complete your payment.";

                    try {
                        const verificationResponse = await verifyWorkshop({
                            razorpay_order_id: razorpayOrderId,
                            razorpay_payment_id: paymentResponse.razorpay_payment_id,
                            razorpay_signature: paymentResponse.razorpay_signature,
                            purchaseId: purchaseId
                        }).unwrap();

                        // Remove overlay
                        const overlayElement = document.getElementById("verifying-overlay");
                        if (overlayElement) {
                            document.body.removeChild(overlayElement);
                        }
                        window.onbeforeunload = null;

                        if (verificationResponse.success) {
                            // Use environment variables for community links
                            setWorkshopLinks({
                                whatsappLink: WHATSAPP_GROUP_LINK,
                                communityLink: COMMUNITY_LINK,
                                zoomLink: ZOOM_MEETING_LINK,
                                workshopTitle: item.course_title,
                                // You can still get workshop-specific data from API if needed
                                workshopDate: verificationResponse.workshop?.startDate || verificationResponse.startDate,
                                workshopTime: verificationResponse.workshop?.startTime || verificationResponse.startTime
                            });

                            message.success("Payment successful!");
                            setShowThankYou(true);
                        } else {
                            message.error("Payment verification failed. Please contact support.");
                        }
                    } catch (error) {
                        console.error("Payment verification failed:", error);

                        // Remove overlay on error
                        const overlayElement = document.getElementById("verifying-overlay");
                        if (overlayElement) {
                            document.body.removeChild(overlayElement);
                        }
                        window.onbeforeunload = null;

                        message.error("Payment verification failed. Please contact support if amount was deducted.");
                    }
                },
                prefill: {
                    name: userInfo?.username || guestDetails?.name || "",
                    email: userInfo?.email || guestDetails?.email || "",
                },
                theme: {
                    color: "#1890ff",
                },
                modal: {
                    ondismiss: function () {
                        setLoading(false);
                        message.info("Payment cancelled");
                    }
                }
            };

            const razorpay = new window.Razorpay(options);
            razorpay.open();

        } catch (error) {
            console.error("Payment initiation failed:", error);
            message.error(error?.data?.message || "Payment initiation failed. Please try again.");
            setLoading(false);
        }
    };

    const handleCloseModal = () => {
        setShowThankYou(false);
        setWorkshopLinks(null);
        closeModal();
    };

    const handleGoToCourses = () => {
        handleCloseModal();
        navigate('/course');
    };

    const openLink = (url) => {
        if (url) {
            window.open(url, '_blank', 'noopener,noreferrer');
        }
    };

    console.log(workshopLinks, 'links')

    // Thank you page component
    const ThankYouPage = () => (
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
            {/* Success Animation Container */}
            <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '20px',
                padding: '30px 20px',
                marginBottom: '30px',
                position: 'relative',
                overflow: 'hidden'
            }}>
                {/* Decorative elements */}
                <div style={{
                    position: 'absolute',
                    top: '-50px',
                    right: '-50px',
                    width: '100px',
                    height: '100px',
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: '50%'
                }} />
                <div style={{
                    position: 'absolute',
                    bottom: '-30px',
                    left: '-30px',
                    width: '80px',
                    height: '80px',
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: '50%'
                }} />

                <div style={{ position: 'relative', zIndex: 1 }}>
                    <CheckCircleOutlined style={{
                        fontSize: '60px',
                        color: '#52c41a',
                        marginBottom: '15px',
                        filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.1))'
                    }} />
                    <Typography.Title level={2} style={{ color: 'white', margin: '10px 0', fontWeight: 'bold' }}>
                        Payment Successful! 🎉
                    </Typography.Title>
                    <Typography.Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: '16px' }}>
                        Welcome to "{workshopLinks?.workshopTitle}"
                    </Typography.Text>
                </div>
            </div>

            {/* Workshop Schedule Card */}
            {workshopLinks?.workshopDate && (
                <div style={{
                    marginBottom: 25,
                    padding: 20,
                    background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)',
                    borderRadius: '15px',
                    color: 'white',
                    boxShadow: '0 8px 25px rgba(238, 90, 36, 0.3)'
                }}>
                    <Typography.Title level={4} style={{ color: 'white', marginBottom: 10 }}>
                        🗓️ Workshop Schedule
                    </Typography.Title>
                    <Typography.Text style={{ color: 'white', fontSize: '16px', fontWeight: '500' }}>
                        {new Date(workshopLinks.workshopDate).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        })}
                    </Typography.Text>
                    {workshopLinks?.workshopTime && (
                        <Typography.Text style={{ color: 'white', fontSize: '16px', marginLeft: 10 }}>
                            at {workshopLinks.workshopTime}
                        </Typography.Text>
                    )}
                </div>
            )}

            {/* Community Section */}
            <div style={{
                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                borderRadius: '15px',
                padding: '25px 20px',
                marginBottom: '25px'
            }}>
                <Typography.Title level={3} style={{ color: 'white', marginBottom: 20, fontWeight: 'bold' }}>
                    Join Our Community 🚀
                </Typography.Title>

                <Space direction="vertical" size="large" style={{ width: '100%' }}>
                    {WHATSAPP_GROUP_LINK && (
                        <Button
                            type="primary"
                            size="large"
                            icon={<WhatsAppOutlined />}
                            onClick={() => openLink(WHATSAPP_GROUP_LINK)}
                            style={{
                                background: 'linear-gradient(135deg, #25D366, #128C7E)',
                                border: 'none',
                                width: '100%',
                                maxWidth: 320,
                                height: 55,
                                borderRadius: '12px',
                                fontSize: '16px',
                                fontWeight: '600',
                                boxShadow: '0 6px 20px rgba(37, 211, 102, 0.4)',
                                transition: 'all 0.3s ease',
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 8px 25px rgba(37, 211, 102, 0.5)';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = '0 6px 20px rgba(37, 211, 102, 0.4)';
                            }}
                        >
                            Join WhatsApp Group
                        </Button>
                    )}

                    {COMMUNITY_LINK && (
                        <Button
                            type="primary"
                            size="large"
                            icon={<TeamOutlined />}
                            onClick={() => openLink(COMMUNITY_LINK)}
                            style={{
                                background: 'linear-gradient(135deg, #722ED1, #531dab)',
                                border: 'none',
                                width: '100%',
                                maxWidth: 320,
                                height: 55,
                                borderRadius: '12px',
                                fontSize: '16px',
                                fontWeight: '600',
                                boxShadow: '0 6px 20px rgba(114, 46, 209, 0.4)',
                                transition: 'all 0.3s ease',
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 8px 25px rgba(114, 46, 209, 0.5)';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = '0 6px 20px rgba(114, 46, 209, 0.4)';
                            }}
                        >
                            👥 Join Community
                        </Button>
                    )}

                    {ZOOM_MEETING_LINK && (
                        <Button
                            type="primary"
                            size="large"
                            icon={<VideoCameraOutlined />}
                            onClick={() => openLink(ZOOM_MEETING_LINK)}
                            style={{
                                background: 'linear-gradient(135deg, #2D8CFF, #1c5aa8)',
                                border: 'none',
                                width: '100%',
                                maxWidth: 320,
                                height: 55,
                                borderRadius: '12px',
                                fontSize: '16px',
                                fontWeight: '600',
                                boxShadow: '0 6px 20px rgba(45, 140, 255, 0.4)',
                                transition: 'all 0.3s ease',
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 8px 25px rgba(45, 140, 255, 0.5)';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = '0 6px 20px rgba(45, 140, 255, 0.4)';
                            }}
                        >
                            📹 Join Zoom Meeting
                        </Button>
                    )}
                </Space>
            </div>



            {/* Success celebration note */}
            <div style={{
                marginTop: 20,
                padding: 15,
                background: 'rgba(82, 196, 26, 0.1)',
                borderRadius: '10px',
                border: '1px solid rgba(82, 196, 26, 0.3)'
            }}>
                <Typography.Text style={{
                    color: '#389e0d',
                    fontSize: '14px',
                    fontStyle: 'italic'
                }}>
                    🎊 You're all set! Get ready for an amazing learning experience!
                </Typography.Text>
            </div>
        </div>
    );
    return (
        <Modal
            title={showThankYou ? "Workshop Access Details" : "Confirm Your Purchase"}
            open={isModalOpen}
            onCancel={() => {
                if (!loading) {
                    handleCloseModal();
                }
            }}
            footer={
                showThankYou ? [
                    <Button key="close" type="primary" onClick={handleCloseModal}>
                        Close
                    </Button>,
                ] : [
                    <Button key="cancel" onClick={closeModal} disabled={loading}>
                        Cancel
                    </Button>,
                    <Button
                        key="pay"
                        type="primary"
                        style={{ backgroundColor: "#006d75" }}
                        onClick={handlePayment}
                        loading={loading}
                        disabled={!item}
                    >
                        Confirm to Pay ₹{item?.price || 0}
                    </Button>,
                ]
            }
            width={showThankYou ? 700 : 600}
            maskClosable={!loading}
            closable={!loading}
        >
            {showThankYou ? (
                <ThankYouPage />
            ) : (
                <Spin spinning={loading} tip="Processing payment...">
                    {item && (
                        <>
                            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
                                <Col span={6}>
                                    <Image
                                        src={item.course_image}
                                        alt={item.course_title}
                                        width={80}
                                        height={80}
                                        style={{ borderRadius: "8px", objectFit: "cover" }}
                                        fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCYh2zi+oLMpMzyhRcASGUqqCZ16yno6CkYGRAQMDKMwhqj/fAIcloxgHQqxAjIHBEugw5sUIsSQpBobtQPdLciLEVJYzMPBHMDBsayhILEqEO4DxG0txmrERhM29nYGBddr//5/DGRjYNRkY/l7////39v///y4Dmn+LgeHANwDrkl1AuO+pmgAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAwqADAAQAAAABAAAAwwAAAAD9b/HnAAAHlklEQVR4Ae3dP3Ik1RUG8A+b4Jw4h0SHqCXBU0zUiKqLxCCUK+MdDJcWOI2iqLCLCjhzRhUvgFiCoAIDhJjSjsBAGOEhzckINpqaXj1+v/7zvjfv/79jHnU61Xfe+/7g3bfd7/39H7+YHAAADAAEA..."
                                    />
                                </Col>
                                <Col span={18}>
                                    <Typography.Title level={5}>
                                        {item.course_title}
                                    </Typography.Title>
                                    <Typography.Paragraph>
                                        <strong>Price:</strong> ₹{item.price}
                                    </Typography.Paragraph>
                                    <Typography.Paragraph>
                                        <strong>Duration:</strong> {item.course_duration} hours
                                    </Typography.Paragraph>
                                </Col>
                            </Row>

                            {!userInfo && (
                                <div style={{ marginTop: 20, padding: 16, backgroundColor: "#f9f9f9", borderRadius: 8 }}>
                                    <Typography.Title level={5}>Guest Details</Typography.Title>
                                    <Form form={form} layout="vertical">


                                        <Form.Item
                                            label="Email"
                                            name="email"
                                            rules={[
                                                { required: true, message: 'Please enter your email' },
                                                { type: 'email', message: 'Please enter a valid email' }
                                            ]}
                                        >
                                            <Input placeholder="Enter your email address" />
                                        </Form.Item>


                                    </Form>
                                </div>
                            )}

                            {userInfo && (
                                <div style={{ marginTop: 20, padding: 16, backgroundColor: "#f0f8f0", borderRadius: 8 }}>
                                    <Typography.Title level={5}>Booking Details</Typography.Title>
                                    <Typography.Paragraph>
                                        <strong>Name:</strong> {userInfo.username}
                                    </Typography.Paragraph>
                                    <Typography.Paragraph>
                                        <strong>Email:</strong> {userInfo.email}
                                    </Typography.Paragraph>
                                    {userInfo.mobile && (
                                        <Typography.Paragraph>
                                            <strong>Phone:</strong> {userInfo.mobile}
                                        </Typography.Paragraph>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </Spin>
            )}
        </Modal>
    );
};

export default WorkShopPayment;