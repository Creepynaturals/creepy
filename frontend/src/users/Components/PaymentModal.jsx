import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Modal, Button, Typography, Row, Col, Image, message, Spin } from "antd";
import {
  useCreatePaymentMutation,
  useVerifyPaymentMutation,
} from "../../../../frontend/src/Slices/UserApi";

const PaymentModal = ({ isModalOpen, closeModal, cart, discountedTotal }) => {
  if (!cart || !cart.courses || cart.courses.length === 0) return null;
  const [loading, setLoading] = useState(false);
  console.log(discountedTotal, 'total')
  const { userInfo } = useSelector((state) => state.userAuth)
  console.log(userInfo, 'info')

  const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
  const [createPayment] = useCreatePaymentMutation();
  const [verifyPayment] = useVerifyPaymentMutation();
  const navigate = useNavigate();

  const totalAmount = cart.courses.reduce(
    (sum, item) => sum + Number(item.price),
    0
  );
  const courseIds = cart.courses
    .map((item) => item.course?._id)
    .filter(Boolean);

  const handlePayment = async () => {
    setLoading(true);
    try {
      const response = await createPayment({
        amount: discountedTotal,
        currency: "INR",
        courseId: courseIds,
      }).unwrap();
      closeModal();


      const razorpayOrderId = response.purchase?.payment?.razorpayOrderId;
      const purchaseId = response.purchase?._id;

      if (!razorpayOrderId || !purchaseId) {
        message.error("Failed to initiate payment.");
        setLoading(false);
        return;
      }

      const options = {
        key: razorpayKey,
        amount: discountedTotal * 100,
        currency: "INR",
        name: "Creepys Natural Care",
        description: `Payment for ${cart.courses.length} courses`,
        order_id: razorpayOrderId,
        handler: async function (paymentResponse) {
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
          overlay.innerText = "Verifying payment... Please don’t close or refresh.";
          document.body.appendChild(overlay);

          window.onbeforeunload = () => "Please wait while we complete your payment.";
          try {
            const verificationResponse = await verifyPayment({
              razorpay_order_id: razorpayOrderId,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
            }).unwrap();

            if (verificationResponse.success) {
              message.success("Payment successful!");
              closeModal();
              navigate('/course')
            } else {
              message.error("Payment verification failed.");
            }
          } catch (error) {
            console.error("Payment verification failed:", error);
            message.error("Payment verification failed. Please try again.");
          }
        },
        prefill: {
          name: userInfo.username,
          email: userInfo.email,
          contact: userInfo.mobile,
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
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Confirm Your Purchase"
      open={isModalOpen}
      onCancel={closeModal}
      footer={[
        <Button key="cancel" onClick={closeModal} disabled={loading}>
          Cancel
        </Button>,
        <Button
          key="pay"
          type="primary"
          style={{ backgroundColor: "#006d75" }}
          onClick={handlePayment}
          loading={loading}
        >
          Confirm to Pay ₹{discountedTotal}
        </Button>,
      ]}
    >
      <Spin spinning={loading}>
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
                  <Typography.Paragraph>
                    <strong>Final Price</strong> {discountedTotal}
                  </Typography.Paragraph>
                </Col>
              </Row>
            )
        )}
      </Spin>
    </Modal>
  );
};

export default PaymentModal;
