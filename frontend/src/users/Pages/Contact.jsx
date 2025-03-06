import React from "react";
import { Form, Input, Button, Row, Col, Typography, Select } from "antd";
import { MailOutlined, PhoneOutlined, EnvironmentOutlined } from "@ant-design/icons";
import Header from "../Global/Header";
import CustomFooter from "../Global/Footer";

const { Title, Text } = Typography;
const { Option } = Select;

const Contact = () => {
  return (
    <>
      <Header />
      {/* Hero Section */}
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

      {/* Contact Information Section */}
      <div style={{ padding: "40px 5%" }}>
        <Row gutter={[30, 30]} justify="center" align="middle">
          <Col xs={24} md={6} style={{ textAlign: "center" }}>
            <Title level={3}>Our Offices</Title>
            <Text>Schedule your visit with us.</Text>
          </Col>

          <Col xs={24} md={18}>
            <Row gutter={[30, 30]}>
              <Col xs={24} sm={12} md={8}>
                <Text strong>Address:</Text>
                <p>
                  Creepy’s Natural Care,
                  933, Nutech Court Apartment, Flat C, 11th Sector, 69th Street, KK Nagar, Chennai 600078.
                </p>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Text strong>Phone:</Text>
                <p>
                  <a href="tel:+919042783187" style={{ color: "#0B0B5C" }}>
                    +91 9042783187
                  </a>
                </p>
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Text strong>Email:</Text>
                <p>
                  <div>
                    <a href="mailto:info@creepysnaturalcareacademy.com" style={{ color: "#0B0B5C" }}>
                      info@creepysnaturalcareacademy.com
                    </a>
                  </div>
                  <div>
                    <a href="mailto:admin@creepysnaturalcareacademy.com" style={{ color: "#0B0B5C" }}>
                      admin@creepysnaturalcareacademy.com
                    </a>
                  </div>
                </p>

              </Col>
            </Row>
          </Col>
        </Row>

        {/* Contact Form Section */}
        <Row
          gutter={[30, 30]}
          justify="center"
          align="middle"
          style={{ marginTop: "60px" }}
        >
          <Col xs={24} md={6} style={{ textAlign: "center" }}>
            <Title level={3}>Enquiries</Title>
            <Text>Fill in this form or <strong>send us an email</strong> with your inquiry.</Text>
          </Col>

          <Col xs={24} md={18}>
            <Form layout="vertical">
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12}>
                  <Form.Item label="Name" required>
                    <Input placeholder="Your Full Name" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item label="Company" required>
                    <Input placeholder="Your Company Name" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12}>
                  <Form.Item label="Phone" required>
                    <Input placeholder="Your Phone Number" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item label="Email" required>
                    <Input type="email" placeholder="Your Email Address" />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item label="Subject" required>
                <Select placeholder="Choose a subject">
                  <Option value="general">General Inquiry</Option>
                  <Option value="support">Customer Support</Option>
                  <Option value="partnership">Business Partnership</Option>
                </Select>
              </Form.Item>

              <Form.Item label="Message" required>
                <Input.TextArea rows={4} placeholder="Your Message" />
              </Form.Item>

              <Button
                type="primary"
                htmlType="submit"
                block
                style={{
                  backgroundColor: "#0B0B5C",
                  borderColor: "#0B0B5C",
                  fontWeight: "bold",
                }}
              >
                Submit
              </Button>
            </Form>
          </Col>
        </Row>
      </div>

      <CustomFooter />
    </>
  );
};

export default Contact;
