import React from "react";
import { useNavigate } from "react-router-dom";
import { Form, Input, Button, Typography, Checkbox } from "antd";
import {
  UserOutlined,
  MailOutlined,
  LockOutlined,
  PhoneOutlined,
} from "@ant-design/icons";
import Header from "../Global/Header";
import CustomFooter from "../Global/Footer";

const { Title, Text } = Typography;

const RegisterForm = () => {
  const navigate = useNavigate();

  const onFinish = (values) => {
    console.log("Success:", values);
  };

  return (
    <div>
      <Header />
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "calc(100vh - 64px)",
          backgroundColor: "#f5f5f5",
        }}
      >
        <div
          style={{
            background: "white",
            padding: "2rem",
            borderRadius: "8px",
            boxShadow: "0px 4px 10px rgba(0, 0, 0, 0.1)",
            maxWidth: "400px",
            width: "100%",
            textAlign: "center",
          }}
        >
          <Title level={3} style={{ marginBottom: "1.5rem" }}>
            Create an Account
          </Title>
          <Form name="register" onFinish={onFinish} layout="vertical">
            {/* Username */}
            <Form.Item
              name="username"
              rules={[
                { required: true, message: "Please enter your username!" },
                { min: 3, message: "Username must be at least 3 characters!" },
              ]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="Username"
                style={{ height: "40px" }}
              />
            </Form.Item>

            {/* Email */}
            <Form.Item
              name="email"
              rules={[
                { required: true, message: "Please enter your email!" },
                { type: "email", message: "Enter a valid email!" },
              ]}
            >
              <Input
                prefix={<MailOutlined />}
                placeholder="Email Address"
                style={{ height: "40px" }}
              />
            </Form.Item>

            {/* Mobile */}
            <Form.Item
              name="mobile"
              rules={[
                { required: true, message: "Please enter your mobile number!" },
                {
                  pattern: /^[0-9]{10}$/,
                  message: "Enter a valid 10-digit mobile number!",
                },
              ]}
            >
              <Input
                prefix={<PhoneOutlined />}
                placeholder="Mobile Number"
                style={{ height: "40px" }}
              />
            </Form.Item>

            {/* Password */}
            <Form.Item
              name="password"
              rules={[
                { required: true, message: "Please enter your password!" },
                { min: 6, message: "Password must be at least 6 characters!" },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Password"
                style={{ height: "40px" }}
              />
            </Form.Item>

            {/* Confirm Password */}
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

            {/* Terms & Conditions */}
            <Form.Item name="agree" valuePropName="checked">
              <Checkbox>
                I agree to the{" "}
                <span
                  style={{
                    color: "#0a0a44",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  Terms & Conditions
                </span>
              </Checkbox>
            </Form.Item>

            {/* Register Button */}
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                block
                style={{
                  backgroundColor: "#0a0a44",
                  color: "white",
                  fontWeight: "bold",
                  height: "40px",
                  borderRadius: "6px",
                }}
              >
                Register
              </Button>
            </Form.Item>

            {/* Login Link */}
            <Text type="secondary">
              Already have an account?{" "}
              <span
                onClick={() => navigate("/login")}
                style={{
                  color: "#0a0a44",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                Sign In
              </span>
            </Text>
          </Form>
        </div>
      </div>
      <CustomFooter />
    </div>
  );
};

export default RegisterForm;
