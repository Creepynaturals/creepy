import React from "react";
import { Modal, Button, Typography, Row, Col, Image, message } from "antd";
import { useCreatePaymentMutation } from "../../Slices/UserApi";

const PaymentModal = ({ isModalOpen, closeModal, course }) => {
  if (!course) return null;

  const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
  const [createPayment] = useCreatePaymentMutation();
  const handlePayment = async () => {
    try {
      const { data } = await createPayment({
        amount: course.price * 100,
        currency: "INR",
        courseId: course._id,
      }).unwrap();

      if (!data || !data.orderId) {
        message.error("Failed to initiate payment.");
        return;
      }

      const options = {
        key: razorpayKey,
        amount: course.price * 100,
        currency: "INR",
        name: "Your Company Name",
        description: `Payment for ${course.course_description}`,
        order_id: data.orderId,
        handler: function (response) {
          message.success(
            `Payment successful! Payment ID: ${response.razorpay_payment_id}`
          );
          closeModal();
        },
        prefill: {
          name: "User Name",
          email: "user@example.com",
          contact: "9999999999",
        },
        theme: {
          color: "#1890ff",
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error("Payment initiation failed:", error);
      message.error("Payment initiation failed. Please try again.");
    }
  };

  return (
    <Modal
      title="Confirm Your Purchase"
      open={isModalOpen}
      onCancel={closeModal}
      footer={[
        <Button key="cancel" onClick={closeModal}>
          Cancel
        </Button>,
        <Button key="pay" type="primary" onClick={handlePayment}>
          Confirm to Pay
        </Button>,
      ]}
    >
      <Row gutter={[16, 16]}>
        <Col span={8}>
          <Image
            src={course.course_image}
            alt="Course Image"
            width={120}
            height={120}
            style={{ borderRadius: "8px", objectFit: "cover" }}
          />
        </Col>
        <Col span={16}>
          <Typography.Title level={4}>
            {course.course_description || "No Title Available"}
          </Typography.Title>
          <Typography.Paragraph>
            <strong>Price:</strong> ₹{course.price}
          </Typography.Paragraph>
          <Typography.Paragraph>
            <strong>Lessons:</strong> {course.lessons?.length || 0}
          </Typography.Paragraph>
          <Typography.Paragraph>
            <strong>Duration:</strong> {course.course_duration} hours
          </Typography.Paragraph>
        </Col>
      </Row>
    </Modal>
  );
};

export default PaymentModal;
