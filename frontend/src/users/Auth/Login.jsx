import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Form,
  Input,
  Button,
  Typography,
  Checkbox,
  Row,
  Col,
  message,
  Alert
} from "antd";
import { LockOutlined, MailOutlined, GoogleOutlined } from "@ant-design/icons";
import { useGoogleLogin } from "@react-oauth/google";
import {
  useLoginUserMutation,
  useGoogleLoginMutation,
} from "../../../../frontend/src/Slices/UserApi";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";
import { useDispatch } from "react-redux";
import { setUserCredentials, clearBlockedState } from "../../../../frontend/src/Slices/UserSlice";

const { Title, Text } = Typography;

const LoginForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginUserMutation();
  const [googleSignin] = useGoogleLoginMutation();
  const [forceLoginPrompt, setForceLoginPrompt] = useState(false);
  const [lastTriedValues, setLastTriedValues] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("userInfo");
    if (storedUser) {
      navigate("/dashboard");
    }
  }, [navigate, dispatch]);

  const onFinish = async (values) => {
    try {
      dispatch(clearBlockedState());
      const response = await login(values).unwrap();
      const { username, email, mobile, profileImage, user_type } =
        response.user;

      const userData = { username, email, mobile, profileImage, user_type };
      dispatch(setUserCredentials(userData));
      localStorage.setItem("userInfo", JSON.stringify(userData));
      navigate("/dashboard");
    } catch (error) {
      if (error?.data?.requiresForceLogin) {
        setForceLoginPrompt(true);
        setLastTriedValues(values);
      } else {
        message.error(error?.data?.message || "Login failed");
      }
    }
  };

  const handleGoogleSignIn = useGoogleLogin({
    onSuccess: async (response) => {
      console.log("Redirect URI being used:", window.location.origin);
      try {
        const result = await googleSignin({ code: response.code }).unwrap();
        const { username, email, mobile, profileImage, user_type } =
          result.user;

        const userDataOne = {
          username,
          email,
          mobile,
          profileImage,
          user_type,
        };
        console.log(userDataOne, "user Data");
        if (userDataOne) {
          dispatch(setUserCredentials(userDataOne));
          message.success("User logged in successfully");
          navigate("/dashboard");
        } else {
          message.error("Google login failed. Please try again.");
        }
      } catch (error) {
        message.error(error?.data?.message || "Google login failed.");
      }
    },
    onError: () => {
      message.error("Google login failed. Please try again.");
    },
    flow: "auth-code",
    redirectUri: "https://creepysnaturalcareacademy.com",
    scope:
      "openid email profile https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile",
  });

  return (
    <div>
      <Header />

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "80vh",
          backgroundColor: "#f5f5f5",
          padding: "1rem",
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
            Hi, Welcome back!
          </Title>
          <Form name="login" onFinish={onFinish} layout="vertical">
            {/* Email Field */}
            <Form.Item
              name="email"
              rules={[
                { required: true, message: "Please enter your email!" },
                { type: "email", message: "Enter a valid email!" },
              ]}
            >
              <Input
                prefix={<MailOutlined />}
                placeholder="Username or Email Address"
                style={{ height: "40px" }}
              />
            </Form.Item>

            {/* Password Field */}
            <Form.Item
              name="password"
              style={{ marginBottom: 0 }}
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

            {/* Remember Me & Forgot Password */}
            <Form.Item>
              <Row justify="space-between" align="middle" gutter={[8, 8]}>
                <Col xs={24} sm={12}></Col>
                <Col xs={24} sm={12} style={{ textAlign: "right" }}>
                  <Button
                    type="link"
                    style={{
                      padding: 0,
                      height: "auto",
                      color: "rgb(0, 109, 117)",
                      fontWeight: "bold",
                    }}
                    onClick={() => navigate("/forgot-password")}
                  >
                    Forgot Password?
                  </Button>
                </Col>
              </Row>
            </Form.Item>

            {/* Sign In Button */}
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={isLoading}
                style={{
                  backgroundColor: "#006d75",
                  color: "white",
                  fontWeight: "bold",
                  height: "40px",
                  borderRadius: "6px",
                }}
              >
                Sign In
              </Button>
            </Form.Item>

            {/* Google Sign-In Button */}
            {/* <Button
              block
              onClick={handleGoogleSignIn}
              style={{
                height: "40px",
                borderRadius: "6px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
              }}
            >
              <GoogleOutlined />
              Sign in with Google
            </Button> */}

            {/* Register Link */}
            <Text
              type="secondary"
              style={{ display: "block", marginTop: "1rem" }}
            >
              Don't have an account?{" "}
              <span
                onClick={() => navigate("/register")}
                style={{
                  color: "#006d75",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                Register Now
              </span>
            </Text>
          </Form>
          {forceLoginPrompt && (
            <div style={{ marginTop: "15px" }}>
              <Alert
                message="You're already logged in on another device."
                description="If this was you, you can continue by forcing login. Otherwise, change your password for safety."
                type="info"
                showIcon
              />

              <Button
                type="primary"
                block
                style={{ marginTop: "10px", backgroundColor: "#006d75" }}
                onClick={async () => {
                  try {
                    const response = await login({ ...lastTriedValues, forceLogin: true }).unwrap();
                    const { username, email, mobile, profileImage, user_type } =
                      response.user;

                    const userData = { username, email, mobile, profileImage, user_type };
                    dispatch(setUserCredentials(userData));
                    localStorage.setItem("userInfo", JSON.stringify(userData));
                    navigate("/dashboard");
                    
                  } catch {
                    message.error("Force login failed. Please try again.");
                  }
                }}
              >
                Force Login
              </Button>
            </div>
          )}
        </div>
      </div>

      <CustomFooter />
    </div>
  );
};

export default LoginForm;
