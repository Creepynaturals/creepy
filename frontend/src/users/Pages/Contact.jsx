import React from "react";
import { Form, Input, Button, Row, Col, Typography, Select } from "antd";
import {
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";
import Header from "../Global/Header";
import CustomFooter from "../Global/Footer";

const { Title, Text } = Typography;
const { Option } = Select;

const Contact = () => {
  return (
    <>
      <Header />
      <div
        style={{
          backgroundColor: "#0B0B5C",
          padding: "60px 0",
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
      <div style={{ fontFamily: "Arial, sans-serif", padding: "40px 10%" }}>
        {/* Contact Information Section */}
        <div className="sigma-contact-area sigma-section-padding">
          <div className="container-lg">
            {/* Contact Information Section */}
            <Row gutter={[30, 30]} justify="center" align="middle">
              <Col xs={24} md={6}>
                <div className="sigma-contact-addres-wrap">
                  <Title
                    level={3}
                    className="text-[37px] text-heading leading-[47px] mb-[5px]"
                  >
                    Our Offices
                  </Title>
                  <Text className="text-paragraph">
                    Schedule your visit with us.
                  </Text>
                </div>
              </Col>

              <Col xs={24} md={18}>
                <Row gutter={[30, 30]}>
                  <Col span={8}>
                    <Text strong>
                      Address:
                    </Text>
                    <p>
                      Plot no. 929, 11th Sector, 69th Street, KK Nagar, Chennai
                      600078.
                    </p>
                  </Col>
                  <Col span={8}>
                    <Text strong>
                     Phone:
                    </Text>
                    <p>
                      <a href="tel:+919042783187" style={{ color: "#0B0B5C" }}>
                        +91 9042783187
                      </a>
                    </p>
                  </Col>
                  <Col span={8}>
                    <Text strong>
                      Email:
                    </Text>
                    <p>
                      <a
                        href="mailto:creepyscosmetics@gmail.com"
                        style={{ color: "#0B0B5C" }}
                      >
                        creepyscosmetics@gmail.com
                      </a>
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
              style={{ marginTop: "80px" }}
            >
              <Col xs={24} md={6}>
                <div className="sigma-contact-wrap">
                  <Title level={3}>Enquiries</Title>
                  <Text className="text-paragraph xl:text-[14px]">
                    Fill in this form or <strong>send us an email</strong> with
                    your inquiry.
                  </Text>
                </div>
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
        </div>
      </div>

      <CustomFooter />
    </>
  );
};

export default Contact;
