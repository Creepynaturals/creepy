import React from "react";
import { Modal, Button, Typography, Row, Col, Image, message } from "antd";
import {
  useCreatePaymentMutation,
  useVerifyPaymentMutation,
} from "../../../../frontend/src/Slices/UserApi";

const PaymentModal = ({ isModalOpen, closeModal, cart, discountedTotal }) => {
  if (!cart || !cart.courses || cart.courses.length === 0) return null;

  const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
  const [createPayment] = useCreatePaymentMutation();
  const [verifyPayment] = useVerifyPaymentMutation();

  const totalAmount = cart.courses.reduce(
    (sum, item) => sum + Number(item.price),
    0
  );
  const courseIds = cart.courses
    .map((item) => item.course?._id)
    .filter(Boolean);

  const handlePayment = async () => {
    try {
      const response = await createPayment({
        amount: totalAmount,
        currency: "INR",
        courseId: courseIds,
      }).unwrap();

      const razorpayOrderId = response.purchase?.payment?.razorpayOrderId;
      const purchaseId = response.purchase?._id;

      if (!razorpayOrderId || !purchaseId) {
        message.error("Failed to initiate payment.");
        return;
      }

      const options = {
        key: razorpayKey,
        amount: discountedTotal * 100,
        currency: "INR",
        name: "Your Company Name",
        description: `Payment for ${cart.courses.length} courses`,
        order_id: razorpayOrderId,
        handler: async function (paymentResponse) {
          try {
            const verificationResponse = await verifyPayment({
              razorpay_order_id: razorpayOrderId,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
            }).unwrap();

            if (verificationResponse.success) {
              message.success("Payment successful!");
              closeModal();
            } else {
              message.error("Payment verification failed.");
            }
          } catch (error) {
            console.error("Payment verification failed:", error);
            message.error("Payment verification failed. Please try again.");
          }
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
        <Button key="pay" type="primary" style={{backgroundColor: "#0c0847"}} onClick={handlePayment}>
          Confirm to Pay ₹{discountedTotal}
        </Button>,
      ]}
    >
      {cart.courses.map(
        (item) =>
          item.course && (
            <Row key={item._id} gutter={[16, 16]} style={{ marginBottom: 10 }}>
              <Col span={6}>
                <Image
                  src={item.course.course_image}
                  alt={item.course.course_title}
                  width={80}
                  height={80}
                  style={{ borderRadius: "8px", objectFit: "cover" }}
                />
              </Col>
              <Col span={18}>
                <Typography.Title level={5}>
                  {item.course.course_title}
                </Typography.Title>
                <Typography.Paragraph>
                  <strong>Price:</strong> ₹{item.course.price}
                </Typography.Paragraph>
                <Typography.Paragraph>
                  <strong>Duration:</strong> {item.course.course_duration} hours
                </Typography.Paragraph>
              </Col>
            </Row>
          )
      )}
    </Modal>
  );
};

export default PaymentModal;
