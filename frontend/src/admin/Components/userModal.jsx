import React, { useState } from "react";
import { Modal, Form, Input, Checkbox, Button, message } from "antd";
import {
  useAddUserMutation,
  useVerifyOtpMutation,
} from "../../../../frontend/src/Slices/AdminApi"; // Ensure both are imported
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

const UserModal = ({ isModalOpen, handleCancel, setIsModalOpen,refetch }) => {
  const [form] = Form.useForm();
  const [otp, setOtp] = useState(""); // State for OTP input
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [userData, setUserData] = useState(null); // Store user data for OTP verification
  const [addUser, { isLoading }] = useAddUserMutation();
  const [verifyOtp, { isLoading: verifying }] = useVerifyOtpMutation();

  const onFinish = async (values) => {
    try {
      const response = await addUser(values).unwrap();
      message.success("User added successfully!");
      setUserData(response);
      setOtpModalVisible(true);
      setIsModalOpen(false);
      form.resetFields();
      refetch();
    } catch (error) {
      message.error(error.data?.message || "Failed to add user!");
    }
  };

  const handleOtpVerification = async () => {
    if (!otp) {
      message.error("Please enter the OTP!");
      return;
    }

    try {
      const response = await verifyOtp({
        email: userData.email, // Get email from stored userData
        otp,
      }).unwrap();
      setOtpModalVisible(false);
      setOtp("")
    } catch (error) {
      console.error("OTP Verification Failed:", error);
      message.error(error.data?.message || "Invalid OTP! Please try again.");
      setOtp("")

    }
  };

  return (
    <>
      <Modal
        title="Add User"
        open={isModalOpen}
        onCancel={handleCancel}
        footer={null}
      >
        <Form
          form={form}
          name="basic"
          layout="vertical"
          initialValues={{ remember: true }}
          onFinish={onFinish}
          autoComplete="off"
        >
          <Form.Item
            label="Username"
            name="username"
            rules={[{ required: true, message: "Please input your username!" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Please enter your email!" },
              { type: "email", message: "Please enter a valid email!" },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Mobile"
            name="mobile"
            rules={[
              { required: true, message: "Mobile number is required!" },
              {
                pattern: /^[6-9]\d{9}$/,
                message: "Enter a valid 10-digit mobile number starting with 6-9!",
              },
              {
                validator: (_, value) => {
                  if (value && /^(\d)\1{9}$/.test(value)) {
                    return Promise.reject(new Error('Mobile number cannot have all same digits'));
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input
              placeholder="Enter 10-digit mobile number"
              maxLength={10}
              onKeyPress={(e) => {
                if (!/[0-9]/.test(e.key)) {
                  e.preventDefault();
                }
              }}
              onChange={(e) => {
                const numericValue = e.target.value.replace(/\D/g, '');
                e.target.value = numericValue;
              }}
              onPaste={(e) => {
                e.preventDefault();
                const paste = (e.clipboardData || window.clipboardData).getData('text');
                const numericValue = paste.replace(/\D/g, '').slice(0, 10);
                e.target.value = numericValue;
              }}
            />
          </Form.Item>

          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: "Please input your password!" }]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item
            label="Confirm Password"
            name="confirmPassword"
            dependencies={["password"]}
            rules={[
              { required: true, message: "Please confirm your password!" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("Passwords do not match!"));
                },
              }),
            ]}
          >
            <Input.Password />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              style={{
                backgroundColor: "#006d75",
                borderColor: "#006d75",
              }}
              htmlType="submit"
              loading={isLoading}
            >
              Submit
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Verify OTP"
        open={otpModalVisible}
        onCancel={() => setOtpModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setOtpModalVisible(false)}>
            Cancel
          </Button>,
          <Button
            key="verify"
            type="primary"
            loading={verifying}
            onClick={handleOtpVerification}
            style={{ backgroundColor: "#006d75", color: "white" }}
          >
            Verify OTP
          </Button>,
        ]}
      >
        <p>
          A verification OTP has been sent to your email:{" "}
          <b>{userData?.email}</b>
        </p>
        <Input
          placeholder="Enter OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          style={{ height: "40px", marginBottom: "1rem" }}
        />
      </Modal>
    </>
  );
};

export default UserModal;
