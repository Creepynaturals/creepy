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
} from "antd";
import {
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";
import Header from "../../../../frontend/src/users/Global/Header";
import CustomFooter from "../../../../frontend/src/users/Global/Footer";
import { useSendEnquiryMutation } from "../../../../frontend/src/Slices/UserApi";

const { Title, Text } = Typography;
const { Option } = Select;

const Contact = () => {
  const [sendEnquiry] = useSendEnquiryMutation();
  const [form] = Form.useForm();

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

      <div
        style={{
          backgroundColor: "#0B0B5C",
          padding: "50px 5%",
          textAlign: "center",
          color: "#fff",
        }}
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
      </div>

      <div style={{ padding: "20px 5%", maxWidth: "1200px", margin: "0 auto" }}>
        {/* Contact Information Section */}
        <Row gutter={[30, 30]} justify="center" align="top">
          <Col xs={24} sm={24} md={8} lg={6} style={{ textAlign: "center" }}>
            <Title level={3} style={{ marginBottom: "8px" }}>
              Our Offices
            </Title>
            <Text style={{ fontSize: "16px" }}>Schedule your visit with us.</Text>
          </Col>
          <Col xs={24} sm={24} md={16} lg={18}>
            <Row gutter={[20, 20]}>
              <Col xs={24} sm={12} lg={8}>
                <Text strong>Address:</Text>
                <p style={{ wordBreak: "break-word" }}>
                  Creepy's Natural Care, 933, Nutech Court Apartment, Flat C,
                  11th Sector, 69th Street, KK Nagar, Chennai 600078.
                </p>
              </Col>
              <Col xs={24} sm={12} lg={8}>
                <Text strong>Phone:</Text>
                <p>
                  <a href="tel:+919042783187" style={{ color: "#0B0B5C" }}>
                    +91 9042783187
                  </a>
                </p>
              </Col>
              <Col xs={24} sm={12} lg={8}>
                <Text strong>Email:</Text>
                <p style={{ wordBreak: "break-word" }}>
                  <a
                    href="mailto:info@creepysnaturalcareacademy.com"
                    style={{ color: "#0B0B5C" }}
                  >
                    info@creepysnaturalcareacademy.com
                  </a>
                  <br />
                  <a
                    href="mailto:admin@creepysnaturalcareacademy.com"
                    style={{ color: "#0B0B5C" }}
                  >
                    admin@creepysnaturalcareacademy.com
                  </a>
                </p>
              </Col>
            </Row>
          </Col>
        </Row>

        {/* Enquiry Form Section */}
        <Row
          gutter={[30, 30]}
          justify="center"
          align="top"
          style={{ marginTop: "40px" }}
        >
          <Col xs={24} sm={24} md={8} lg={6} style={{ textAlign: "center" }}>
            <Title level={3} style={{ marginBottom: "8px" }}>
              Enquiries
            </Title>
            <Text style={{ fontSize: "16px" }}>
              Fill in this form or <strong>send us an email</strong> with your
              inquiry.
            </Text>
          </Col>

          <Col xs={24} sm={24} md={16} lg={16}>
            <Form form={form} layout="vertical" onFinish={handleSubmit}>
              <Row gutter={[16, 0]}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    label="Name"
                    name="name"
                    rules={[
                      { required: true, message: "Please enter your name" },
                    ]}
                  >
                    <Input placeholder="Your Full Name" />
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
                        message: "Phone Number should be of 10 digits !!!",
                      },
                    ]}
                  >
                    <Input placeholder="Your Phone Number" />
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
                ]}
              >
                <Input.TextArea rows={4} placeholder="Your Message" />
              </Form.Item>

              <Row justify="center">
                <Col xs={24} sm={16} md={12}>
                  <Button
                    type="primary"
                    htmlType="submit"
                    block
                    style={{
                      backgroundColor: "#0B0B5C",
                      borderColor: "#0B0B5C",
                      height: "auto",
                      padding: "10px 15px",
                      fontSize: "14px",
                    }}
                  >
                    Submit
                  </Button>
                </Col>
              </Row>
            </Form>
          </Col>
        </Row>
      </div>

      <CustomFooter />
    </>
  );
};

export default Contact;
