import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Form,
  Input,
  Button,
  Typography,
  Modal,
  message,
  Row,
  Col,
} from "antd";
import {
  UserOutlined,
  MailOutlined,
  LockOutlined,
  PhoneOutlined,
} from "@ant-design/icons";
import {
  useRegisterUserMutation,
  useVerifyOtpMutation,
} from "../../../../frontend/src/Slices/UserApi";
import { useDispatch } from "react-redux";
import { setUserCredentials } from "../../../../frontend/src/Slices/UserSlice";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";

const { Title, Text } = Typography;

const RegisterForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [register, { isLoading }] = useRegisterUserMutation();
  const [verifyOtp, { isLoading: verifying }] = useVerifyOtpMutation();

  const [isOtpModalVisible, setOtpModalVisible] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [otp, setOtp] = useState("");

  const onFinish = async (values) => {
    try {
      const response = await register(values).unwrap();
      console.log(response, "response")
      setUserEmail(values.email);
      setOtp(""); // Clear OTP when opening modal
      setOtpModalVisible(true);
    } catch (error) {
      console.error("Registration Error:", error);
      message.error(error?.data?.message || "Registration failed");
    }
  };

  const handleOtpVerification = async () => {
    if (!otp || otp.length !== 6) {
      message.error("Please enter a valid 6-digit OTP");
      return;
    }

    try {
      const response = await verifyOtp({ email: userEmail, otp }).unwrap();
      const { username, email, mobile, profileImage, user_type } = response.user;
      const userData = { username, email, mobile, profileImage, user_type };

      dispatch(setUserCredentials(userData));
      localStorage.setItem("userInfo", JSON.stringify(userData));
      setOtp("");
      message.success("OTP Verified Successfully!");
      setOtpModalVisible(false);
      navigate("/dashboard");
    } catch (error) {
      console.error("OTP Verification Failed:", error);
      message.error("Invalid OTP! Please try again.");
      setOtp("");
    }
  };

  const handleOtpChange = (index, value) => {
    // Only allow single digit
    if (value.length > 1) return;
    
    // Only allow numbers
    if (value && !/^[0-9]$/.test(value)) return;

    const newOtp = otp.split('');
    newOtp[index] = value;
    const updatedOtp = newOtp.join('').slice(0, 6);
    setOtp(updatedOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) {
        nextInput.focus();
      }
    }
  };

  const handleOtpKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        // If current input is empty, focus previous and clear it
        const prevInput = document.getElementById(`otp-${index - 1}`);
        if (prevInput) {
          prevInput.focus();
          const newOtp = otp.split('');
          newOtp[index - 1] = '';
          setOtp(newOtp.join(''));
        }
      } else {
        // Clear current input
        const newOtp = otp.split('');
        newOtp[index] = '';
        setOtp(newOtp.join(''));
      }
    }
    // Handle Enter key
    else if (e.key === 'Enter' && otp.length === 6) {
      handleOtpVerification();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const paste = e.clipboardData.getData("text");
    const numericPaste = paste.replace(/\D/g, '').slice(0, 6);
    setOtp(numericPaste);
    
    // Focus the next empty input or the last input
    const nextEmptyIndex = Math.min(numericPaste.length, 5);
    const nextInput = document.getElementById(`otp-${nextEmptyIndex}`);
    if (nextInput) {
      nextInput.focus();
    }
  };

  const handleModalCancel = () => {
    setOtp('');
    setOtpModalVisible(false);
  };

  return (
    <div
      style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}
    >
      <Header />
      <Row
        justify="center"
        align="middle"
        style={{ flex: 1, backgroundColor: "#f5f5f5", padding: "1rem" }}
      >
        <Col xs={24} sm={20} md={12} lg={6} xl={6}>
          <div
            style={{
              background: "white",
              padding: "2rem",
              borderRadius: "8px",
              boxShadow: "0px 4px 10px rgba(0, 0, 0, 0.1)",
              textAlign: "center",
              width: "100%",
            }}
          >
            <Title level={3} style={{ marginBottom: "1.5rem" }}>
              Create an Account
            </Title>
            <Form name="register" onFinish={onFinish} layout="vertical">
              <Form.Item
                name="username"
                rules={[
                  { required: true, message: "Please enter your username!" },
                  {
                    min: 3,
                    message: "Username must be at least 3 characters!",
                  },
                ]}
              >
                <Input
                  prefix={<UserOutlined />}
                  placeholder="Username"
                  style={{ height: "40px" }}
                />
              </Form.Item>

              <Form.Item
                name="email"
                rules={[
                  { required: true, message: "Please enter your email!" },
                  { type: "email", message: "Enter a valid email!" },
                  {
                    validator: (_, value) => {
                      if (!value) return Promise.resolve();

                      const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;

                      return emailRegex.test(value)
                        ? Promise.resolve()
                        : Promise.reject(new Error("Please enter a properly formatted email address."));
                    },
                  },
                ]}
              >
                <Input
                  prefix={<MailOutlined />}
                  placeholder="Email Address"
                  style={{ height: "40px" }}
                />
              </Form.Item>


              <Form.Item
                name="mobile"
                rules={[
                  {
                    required: true,
                    message: "Please enter your mobile number!",
                  },
                  {
                    validator: (_, value) => {
                      if (!value) return Promise.resolve();

                      const mobileRegex = /^[6-9][0-9]{9}$/;
                      return mobileRegex.test(value)
                        ? Promise.resolve()
                        : Promise.reject(
                          new Error("Enter a valid 10-digit mobile number starting with 6-9.")
                        );
                    },
                  },
                ]}
              >
                <Input
                  prefix={<PhoneOutlined />}
                  placeholder="Mobile Number"
                  maxLength={10}
                  inputMode="numeric"
                  onKeyPress={(e) => {
                    if (!/^[0-9]$/.test(e.key)) {
                      e.preventDefault();
                    }
                  }}
                  onPaste={(e) => {
                    const paste = e.clipboardData.getData("text");
                    if (!/^[0-9]+$/.test(paste)) {
                      e.preventDefault();
                    }
                  }}
                  style={{ height: "40px" }}
                />
              </Form.Item>

              <Form.Item
                name="password"
                rules={[
                  { required: true, message: "Please enter your password!" },
                  {
                    min: 6,
                    message: "Password must be at least 6 characters!",
                  },
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="Password"
                  style={{ height: "40px" }}
                />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                dependencies={["password"]}
                rules={[
                  { required: true, message: "Please confirm your password!" },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue("password") === value)
                        return Promise.resolve();
                      return Promise.reject("Passwords do not match!");
                    },
                  }),
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="Confirm Password"
                  style={{ height: "40px" }}
                />
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  disabled={isLoading}
                  style={{
                    backgroundColor: "#006d75",
                    color: "white",
                    fontWeight: "bold",
                    height: "40px",
                    borderRadius: "6px",
                  }}
                >
                  {isLoading ? "Registering..." : "Register"}
                </Button>
              </Form.Item>

              <Text type="secondary">
                Already have an account?
                <span
                  onClick={() => navigate("/login")}
                  style={{
                    color: "#006d75",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  {" "}
                  Sign In{" "}
                </span>
              </Text>
            </Form>
          </div>
        </Col>
      </Row>
      <CustomFooter />

      <Modal
        title="Verify OTP"
        open={isOtpModalVisible}
        onCancel={handleModalCancel}
        width={400}
        centered
        maskClosable={false}
        destroyOnClose={true}
        footer={[
          <Button key="cancel" onClick={handleModalCancel}>
            Cancel
          </Button>,
          <Button
            key="verify"
            type="primary"
            loading={verifying}
            onClick={handleOtpVerification}
            disabled={!otp || otp.length !== 6}
            style={{ backgroundColor: "#006d75", color: "white" }}
          >
            Verify OTP
          </Button>,
        ]}
      >
        <div style={{ padding: "10px 0" }}>
          <p style={{ marginBottom: "20px", fontSize: "14px", color: "#666"}}>
            A verification OTP has been sent to your email address.
          </p>
          
          <div style={{ 
            display: "flex", 
            justifyContent: "center", 
            gap: "8px", 
            marginBottom: "16px" 
          }}>
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <Input
                key={index}
                id={`otp-${index}`}
                value={otp[index] || ''}
                onChange={(e) => handleOtpChange(index, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(index, e)}
                onPaste={index === 0 ? handleOtpPaste : undefined}
                maxLength={1}
                inputMode="numeric"
                autoComplete="off"
                autoFocus={index === 0}
                style={{
                  width: "45px",
                  height: "45px",
                  textAlign: "center",
                  fontSize: "18px",
                  fontWeight: "bold",
                  border: otp[index] ? "2px solid #006d75" : "1px solid #d9d9d9",
                  borderRadius: "6px"
                }}
              />
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default RegisterForm;