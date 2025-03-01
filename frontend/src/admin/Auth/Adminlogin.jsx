import React, { useState } from "react";
import { Form, Input, Button, Card, Typography, Checkbox, Alert } from "antd";
import { UserOutlined, LockOutlined, EyeInvisibleOutlined, EyeTwoTone } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useLoginadminMutation } from "../../Slices/AdminApi";
import { setCredentials } from "../../Slices/AdminSlice";

const LoginPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loginAdmin] = useLoginadminMutation();
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    const { username, password } = values;

    try {
      const response = await loginAdmin({ name: username, passkey: password }).unwrap();

      if (response.admin) {
        dispatch(setCredentials({ name: response.admin.name }));

        setAlert({ type: "success", message: "Login successful!" });
        setTimeout(() => {
          navigate("/admin");
          setAlert(null);
        }, 2000);
      }
    } catch (error) {
      setAlert({ type: "error", message: error?.data?.message || "Login failed. Please try again." });

      setTimeout(() => {
        setAlert(null);
      }, 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", backgroundColor: "#f4f6f8" }}>
      <Card style={{ width: 380, boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)", borderRadius: 10, textAlign: "center", padding: "30px" }}>
        {/* Branding Section */}
        <Typography.Title level={3} style={{ marginBottom: 10 }}>Admin Login</Typography.Title>
        <Typography.Text type="secondary" style={{ marginBottom: 20, display: "block" }}>
          Please sign in to continue
        </Typography.Text>

        {/* Alert Message */}
        {alert && <Alert message={alert.message} type={alert.type} showIcon closable style={{ marginBottom: 20 }} />}

        {/* Login Form */}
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
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Password"
              iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
            />
          </Form.Item>

          <Form.Item>
            <Checkbox>Remember Me</Checkbox>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading} style={{ backgroundColor: "#1890ff", borderColor: "#597ef7" }}>
              Login
            </Button>
          </Form.Item>
        </Form>

        <Typography.Text type="secondary">
          Forgot password? <a href="/forgot-password">Reset it here</a>
        </Typography.Text>
      </Card>
    </div>
  );
};

export default LoginPage;
