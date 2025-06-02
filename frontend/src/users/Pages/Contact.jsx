import React from "react";
import {
  Form,
  Input,
  Button,
  Row,
  Col,
  Typography,
  Select,
  message,
  Spin,
} from "antd";
import {
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";
import { motion } from "framer-motion";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";
import {
  useSendEnquiryMutation,
  useGetCompanyDetailsUserQuery
} from "../../../../frontend/src/Slices/UserApi";

const { Title, Text } = Typography;
const { Option } = Select;

const Contact = () => {
  const [sendEnquiry] = useSendEnquiryMutation();
  const { data: companyDetails, isLoading } = useGetCompanyDetailsUserQuery();
  const [form] = Form.useForm();

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  };

  const handleSubmit = async (values) => {
    try {
      await sendEnquiry(values).unwrap();
      message.success("Your enquiry has been submitted successfully!");
      form.resetFields();
    } catch (error) {
      message.error("Failed to submit your enquiry. Please try again.");
      console.log(error.message);
    }
  };

  return (
    <>
      <Header />

      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        style={{
          backgroundColor: "#006d75",
          padding: "50px 5%",
          textAlign: "center",
          color: "#fff",
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <Text
            style={{
              color: "#FFC107",
              textTransform: "uppercase",
              fontSize: "18px",
              fontWeight: "bold",
            }}
          >
            Contact Us
          </Text>
          <Title level={1} style={{ color: "#fff", margin: "10px 0" }}>
            Get In Touch
          </Title>
        </motion.div>
      </motion.div>

      <div style={{ padding: "20px 5%", maxWidth: "1400px", margin: "0 auto" }}>
        {/* Contact Information Section */}
        <Row gutter={[30, 30]} justify="center" align="top">
          <Col xs={24} sm={24} md={8} lg={6} style={{ textAlign: "center" }}>
            <motion.div initial="hidden" animate="visible" variants={fadeIn}>
              <Title
                level={3}
                style={{ marginBottom: "8px", color: "#FFB800" }}
              >
                Our Offices
              </Title>
              <Title level={3} style={{ fontSize: "16px" }}>
                Schedule your visit with us.
              </Title>
            </motion.div>
          </Col>
          <Col xs={24} sm={24} md={16} lg={18}>
            {isLoading ? (
              <div style={{ textAlign: "center", padding: "40px 0" }}>
                <Spin size="large" />
                <p style={{ marginTop: 16 }}>Loading company details...</p>
              </div>
            ) : (
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
              >
                <Row gutter={[20, 20]}>
                  <Col xs={24} sm={12} lg={8}>
                    <motion.div variants={fadeIn}>
                      <Title level={3} style={{ color: "#FFB800" }}>
                        <EnvironmentOutlined /> Address:
                      </Title>
                      <p style={{ wordBreak: "break-word" }}>
                        {companyDetails?.company_name}, {companyDetails?.address}
                      </p>
                    </motion.div>
                  </Col>
                  <Col xs={24} sm={12} lg={8}>
                    <motion.div variants={fadeIn}>
                      <Title level={3} style={{ color: "#FFB800" }}>
                        <PhoneOutlined /> Phone:
                      </Title>
                      <p>
                        <a href={`tel:${companyDetails?.mobile_number}`} style={{ color: "black" }}>
                          {companyDetails?.mobile_number}
                        </a>
                      </p>
                    </motion.div>
                  </Col>
                  <Col xs={24} sm={12} lg={8}>
                    <motion.div variants={fadeIn}>
                      <Title level={3} style={{ color: "#FFB800" }}>
                        <MailOutlined /> Email:
                      </Title>
                      <p>
                        <a
                          href={`mailto:${companyDetails?.primary_email}`}
                          style={{ color: "black" }}
                        >
                          {companyDetails?.primary_email}
                        </a>
                        <br />
                        {companyDetails?.secondary_email && (
                          <a
                            href={`mailto:${companyDetails?.secondary_email}`}
                            style={{ color: "black" }}
                          >
                            {companyDetails?.secondary_email}
                          </a>
                        )}
                      </p>
                    </motion.div>
                  </Col>
                </Row>
              </motion.div>
            )}
          </Col>
        </Row>

        {/* Enquiry Form Section */}
        <Row
          gutter={[30, 30]}
          justify="center"
          align="top"
          style={{ marginTop: "40px" }}
        >
          <Col xs={24} sm={24} md={16} lg={16} style={{ textAlign: "center" }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
            >
              <Title
                level={3}
                style={{ marginBottom: "8px", color: "#FFB800" }}
              >
                Enquiries
              </Title>
              <Text style={{ fontSize: "16px" }}>
                Fill in this form or{" "}
                <strong style={{ color: "#006d75" }}>send us an email</strong>{" "}
                with your inquiry.
              </Text>
            </motion.div>
          </Col>

          <Col xs={24} sm={24} md={16} lg={16}>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.6 }}
              whileHover={{ boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)" }}
              style={{ padding: "20px", borderRadius: "8px" }}
            >
              <Form form={form} layout="vertical" onFinish={handleSubmit}>
                <Row gutter={[16, 0]}>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      label="Name"
                      name="name"
                      rules={[
                        { required: true, message: "Please enter your name" },
                        {
                          max: 60,
                          message: "Name cannot exceed 60 characters"
                        },
                      ]}
                    >
                      <Input
                        placeholder="Your Full Name"
                        maxLength={60}
                        showCount
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      label="Email"
                      name="email"
                      rules={[
                        {
                          required: true,
                          type: "email",
                          message: "Please enter a valid email",
                        },
                      ]}
                    >
                      <Input placeholder="Your Email Address" />
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={[16, 0]}>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      label="Phone"
                      name="phoneno"
                      rules={[
                        {
                          required: true,
                          message: "Please enter your phone number",
                        },
                        {
                          pattern: /^[0-9]{10}$/,
                          message: "Phone Number should be exactly 10 digits",
                        },
                      ]}
                    >
                      <Input
                        placeholder="Your Phone Number"
                        maxLength={10}
                        onKeyPress={(e) => {
                          // Only allow numeric characters
                          if (!/[0-9]/.test(e.key)) {
                            e.preventDefault();
                          }
                        }}
                        onPaste={(e) => {
                          // Prevent pasting non-numeric content
                          const paste = (e.clipboardData || window.clipboardData).getData('text');
                          if (!/^[0-9]+$/.test(paste)) {
                            e.preventDefault();
                          }
                        }}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item
                      label="Subject"
                      name="subject"
                      rules={[
                        { required: true, message: "Please select a subject" },
                      ]}
                    >
                      <Select placeholder="Choose a subject">
                        <Option value="general">General Inquiry</Option>
                        <Option value="support">Customer Support</Option>
                      </Select>
                    </Form.Item>
                  </Col>
                </Row>

                <Form.Item
                  label="Message"
                  name="message"
                  rules={[
                    { required: true, message: "Please enter your message" },
                    {
                      max: 600,
                      message: "Message cannot exceed 600 characters"
                    },
                  ]}
                >
                  <Input.TextArea
                    rows={4}
                    placeholder="Your Message"
                    showCount
                    maxLength={600}
                  />
                </Form.Item>

                <Row justify="center">
                  <Col xs={24} sm={16} md={12}>
                    <motion.div
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Button
                        type="primary"
                        htmlType="submit"
                        block
                        style={{
                          backgroundColor: "#006d75",
                          borderColor: "#006d75",
                          height: "auto",
                          padding: "10px 15px",
                          fontSize: "14px",
                          borderRadius: "18px",
                        }}
                      >
                        Submit
                      </Button>
                    </motion.div>
                  </Col>
                </Row>
              </Form>
            </motion.div>
          </Col>
        </Row>
      </div>

      <CustomFooter />
    </>
  );
};

export default Contact;