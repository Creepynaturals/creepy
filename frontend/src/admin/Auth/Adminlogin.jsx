import React, { useState } from "react";
import { Form, Input, Button, Card, Alert } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useLoginadminMutation } from "../../Slices/AdminApi";
import { setCredentials } from "../../Slices/AdminSlice";

const LoginPage = () => {
  const navigate = useNavigate();
  const [loginAdmin] = useLoginadminMutation();
  const dispatch = useDispatch();
  const [alert, setAlert] = useState(null); // State to manage alerts

  const onFinish = async (values) => {
    const { username, password } = values;
    try {
      const response = await loginAdmin({ name: username, passkey: password }).unwrap();
      console.log(response,'resp')
      if (response.admin) {
        const admin = response.admin;
        dispatch(setCredentials({ name: admin.name }));

        setAlert({ type: "success", message: "Login successful!" });

        setTimeout(() => {
          navigate("/admin");
          setAlert(null);
        }, 2000);
      }
    } catch (error) {
      console.error("Admin login failed:", error);

      setAlert({ type: "error", message: `${error?.data?.message}` || `${response?.message}` });

      setTimeout(() => {
        setAlert(null);
      }, 3000);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        backgroundColor: "#f0f5ff",
        position: "relative", // Ensure absolute positioning of alert
      }}
    >
      {/* Alert Message at Top-Right */}
      {alert && (
        <div
          style={{
            position: "absolute",
            top: 20,
            right: 20,
            zIndex: 1000, // Ensure it's above other components
            width: 300, // Fixed width for alert box
          }}
        >
          <Alert message={alert.message} type={alert.type} showIcon closable />
        </div>
      )}

      <Card
        title="Admin Login"
        style={{
          width: 350,
          boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
          borderRadius: 10,
          textAlign: "center",
        }}
      >
        <Form name="login" onFinish={onFinish} layout="vertical">
          <Form.Item
            name="username"
            rules={[{ required: true, message: "Please enter your username!" }]}
          >
            <Input prefix={<UserOutlined />} placeholder="Username" />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: "Please enter your password!" }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Password" />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              style={{ backgroundColor: "#1890ff", borderColor: "#597ef7" }}
            >
              Login
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default LoginPage;
