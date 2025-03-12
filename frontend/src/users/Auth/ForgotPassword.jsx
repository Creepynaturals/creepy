import React from "react";
import { Form, Input, Button, Typography, Card } from "antd";
import { LeftOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";

const { Title, Text } = Typography;

const ForgotPassword = () => {
  const onFinish = (values) => {
    console.log("Submitted: ", values);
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
            maxWidth: "400px",
            width: "100%",
            textAlign: "center",
          }}
        >
          <Title level={3} style={{ fontWeight: 700 }}>
            YourApp
          </Title>
          <Title level={4}>Forgot Password? 🔒</Title>
          <Text type="secondary">
            Enter your email and we’ll send you instructions to reset your
            password.
          </Text>

          <Form layout="vertical" onFinish={onFinish} style={{ marginTop: 16 }}>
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
                placeholder="john.doe@gmail.com"
                style={{ height: "40px" }}
              />
            </Form.Item>

            <Form.Item>
              <Button
                style={{ backgroundColor: "#0a0a44" }}
                type="primary"
                htmlType="submit"
                block
              >
                Send Reset Link
              </Button>
            </Form.Item>
          </Form>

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
