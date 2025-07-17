import React, { useState } from "react";
import { Form, Input, Button, Typography, message } from "antd";
import {
  LeftOutlined,
  LockOutlined,
  MailOutlined,
  ArrowLeftOutlined
} from "@ant-design/icons";
import { Link } from "react-router-dom";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";
import {
  useForgotPasswordMutation,
  useVerifyOtpResetPasswordMutation,
} from "../../../../frontend/src/Slices/UserApi";

const { Title, Text } = Typography;

const ForgotPassword = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [userEmail, setUserEmail] = useState("");
  const [userOtp, setUserOtp] = useState("");
  const [emailForm] = Form.useForm();
  const [otpForm] = Form.useForm();
  const [passwordForm] = Form.useForm();

  const [forgotPassword, { isLoading: isLoadingOTP }] =
    useForgotPasswordMutation();
  const [verifyOtpResetPassword, { isLoading: isLoadingReset }] =
    useVerifyOtpResetPasswordMutation();

  const requestOTP = async (values) => {
    try {
      const response = await forgotPassword(values).unwrap();

      if (response.success) {
        message.success("OTP sent to your email");
        setUserEmail(values.email);
        setCurrentStep(1);
      }
    } catch (error) {
      message.error(error?.data?.message || "Failed to send OTP");
    }
  };

  const verifyOTP = async (values) => {
    setUserOtp(values.otp);
    setCurrentStep(2);
  };

  const resetPassword = async (values) => {
    try {
      const response = await verifyOtpResetPassword({
        email: userEmail,
        otp: userOtp,
        password: values.password,
        confirmPassword: values.confirmPassword,
      }).unwrap();

      if (response.success) {
        message.success("Password reset successful");
        setTimeout(() => {
          window.location.href = "/login";
        }, 2000);
      }
    } catch (error) {
      const errorMessage = error?.data?.message || "Failed to reset password";
      message.error(errorMessage);

      if (errorMessage === "Invalid OTP") {
        setCurrentStep(1);
      } else if (errorMessage === "All fields are required") {
        message.error("Please complete all steps in order");
      }
    }
  };

  const renderEmailStep = () => (
    <Form
      form={emailForm}
      layout="vertical"
      onFinish={requestOTP}
      style={{ marginTop: 16 }}
    >
      <Form.Item
        name="email"
        label="Email"
        rules={[
          {
            required: true,
            type: "email",
            message: "Please enter a valid email!",
          },
        ]}
      >
        <Input
          prefix={<MailOutlined />}
          placeholder="john.doe@gmail.com"
          style={{ height: "40px" }}
        />
      </Form.Item>

      <Form.Item>
        <Button
          style={{ backgroundColor: "#006d75" }}
          type="primary"
          htmlType="submit"
          block
          loading={isLoadingOTP}
        >
          Send OTP
        </Button>
      </Form.Item>
    </Form>
  );

  const renderOTPStep = () => (
    <Form
      form={otpForm}
      layout="vertical"
      onFinish={verifyOTP}
      style={{ marginTop: 16 }}
    >
      <Text type="secondary" style={{ display: "block", marginBottom: "16px" }}>
        We've sent a 6-digit OTP to <strong>{userEmail}</strong>
      </Text>

      <Form.Item
        name="otp"
        label="Enter OTP"
        rules={[
          {
            required: true,
            message: "Please enter the OTP sent to your email!",
          },
          {
            pattern: /^\d{6}$/,
            message: "OTP must be 6 digits!",
          },
        ]}
      >
        <Input
          placeholder="Enter 6-digit OTP"
          style={{ height: "40px" }}
          maxLength={6}
        />
      </Form.Item>

      <Form.Item>
        <Button
          style={{ backgroundColor: "#006d75" }}
          type="primary"
          htmlType="submit"
          block
        >
          Verify OTP
        </Button>
      </Form.Item>

      <Form.Item>
        <Button
          type="link"
          onClick={() => requestOTP({ email: userEmail })}
          disabled={isLoadingOTP}
        >
          Resend OTP
        </Button>
      </Form.Item>

      <Button
        type="text"
        style={{ marginTop: 8 }}
        icon={<ArrowLeftOutlined />}
        onClick={() => setCurrentStep(0)}
      >
         Back to Email
      </Button>
    </Form>
  );

  const renderPasswordStep = () => (
    <Form
      form={passwordForm}
      layout="vertical"
      onFinish={resetPassword}
      style={{ marginTop: 16 }}
    >
      <Form.Item
        name="password"
        label="New Password"
        rules={[
          {
            required: true,
            message: "Please enter your new password!",
          },
          {
            min: 8,
            message: "Password must be at least 8 characters!",
          },
        ]}
      >
        <Input.Password
          prefix={<LockOutlined />}
          placeholder="Enter new password"
          style={{ height: "40px" }}
        />
      </Form.Item>

      <Form.Item
        name="confirmPassword"
        label="Confirm Password"
        dependencies={["password"]}
        rules={[
          {
            required: true,
            message: "Please confirm your password!",
          },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue("password") === value) {
                return Promise.resolve();
              }
              return Promise.reject(
                new Error("The two passwords do not match!")
              );
            },
          }),
        ]}
      >
        <Input.Password
          prefix={<LockOutlined />}
          placeholder="Confirm new password"
          style={{ height: "40px" }}
        />
      </Form.Item>

      <Form.Item>
        <Button
          style={{ backgroundColor: "#006d75" }}
          type="primary"
          htmlType="submit"
          block
          loading={isLoadingReset}
        >
          Reset Password
        </Button>
      </Form.Item>

      <Button
        type="text"
        style={{ marginTop: 8 }}
        onClick={() => setCurrentStep(1)}
      >
        Back to OTP Verification
      </Button>
    </Form>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return renderEmailStep();
      case 1:
        return renderOTPStep();
      case 2:
        return renderPasswordStep();
      default:
        return renderEmailStep();
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 0:
        return "Forgot Password? 🔒";
      case 1:
        return "Enter OTP 🔐";
      case 2:
        return "Set New Password 🔒";
      default:
        return "Forgot Password? 🔒";
    }
  };

  const getStepDescription = () => {
    switch (currentStep) {
      case 0:
        return "Enter your email and we'll send you an OTP to reset your password.";
      case 1:
        return "Enter the 6-digit OTP sent to your email.Please Check Your Spam Folder!!";
      case 2:
        return "Create a new secure password for your account.";
      default:
        return "Enter your email and we'll send you an OTP to reset your password.";
    }
  };

  return (
    <>
      <Header />
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "calc(80vh - 64px)",
          backgroundColor: "#f5f5f5",
        }}
      >
        <div
          style={{
            background: "white",
            padding: "2rem",
            borderRadius: "8px",
            boxShadow: "0px 4px 10px rgba(0, 0, 0, 0.1)",
            maxWidth: "450px",
            width: "100%",
            textAlign: "center",
          }}
        >
          <div style={{ marginBottom: 24 }}>
            <Text type="secondary">
              Step {currentStep + 1} of 3:{" "}
              {currentStep === 0
                ? "Email"
                : currentStep === 1
                ? "Verify"
                : "Reset"}
            </Text>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                margin: "12px auto",
                maxWidth: "280px",
              }}
            >
              <div
                style={{
                  width: "80px",
                  height: "4px",
                  backgroundColor: currentStep >= 0 ? "#006d75" : "#d9d9d9",
                  borderRadius: "2px",
                }}
              />
              <div
                style={{
                  width: "80px",
                  height: "4px",
                  backgroundColor: currentStep >= 1 ? "#006d75" : "#d9d9d9",
                  borderRadius: "2px",
                }}
              />
              <div
                style={{
                  width: "80px",
                  height: "4px",
                  backgroundColor: currentStep >= 2 ? "#006d75" : "#d9d9d9",
                  borderRadius: "2px",
                }}
              />
            </div>
          </div>

          <Title level={4}>{getStepTitle()}</Title>
          <Text type="secondary">{getStepDescription()}</Text>

          {renderCurrentStep()}

          <div
            style={{ marginTop: 16, display: "flex", justifyContent: "center" }}
          >
            <Link
              to="/login"
              style={{
                color: "#1890ff",
                display: "flex",
                alignItems: "center",
              }}
            >
              <LeftOutlined style={{ marginRight: 8 }} />
              Back to login
            </Link>
          </div>
        </div>
      </div>
      <CustomFooter />
    </>
  );
};

export default ForgotPassword;
