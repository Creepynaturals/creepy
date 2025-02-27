import { React, useEffect } from "react";
import { Layout, Row, Col, Typography } from "antd";
import { Link, useLocation } from "react-router-dom";

const { Footer } = Layout;
const { Title, Text } = Typography;

const CustomFooter = () => {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const isActive = (path) => location.pathname === path;
  return (
    <Footer style={footerStyle}>
      <Row gutter={[32, 32]} justify="space-between">
        {/* Left - Brand Details */}
        <Col xs={24} md={8}>
          <img
            src="https://creepysnaturalcare.com/wp-content/uploads/2019/12/creppy-logo-1.png"
            alt="Creepys Logo"
            style={logoStyle}
          />
          <Title level={5} style={titleStyle}>
            Creepys Natural Care
          </Title>
          <Text style={textStyle}>
            Creepys Cosmetics, Indian Overseas Bank, <br />
            Current A/C: 149202000001118, <br />
            IFSC: IOBA0001492, <br />
            KK Nagar Branch, Chennai.
          </Text>

          <Text style={textStyle}>Google Pay: 9042783187</Text>
          <Text style={textStyle}>Paytm: 9042783187</Text>
          <Text style={textStyle}>PhonePe: 9042783187</Text>
        </Col>

        {/* Center - Quick Links */}
        <Col xs={12} md={4}>
          <Title level={5} style={titleStyle}>
            Quick Links
          </Title>
          <Link to="/" style={isActive("/") ? activeLinkStyle : linkStyle}>
            Home
          </Link>
          <Link
            to="/about"
            style={isActive("/about") ? activeLinkStyle : linkStyle}
          >
            About Us
          </Link>
          <Link
            to="/courses"
            style={isActive("/courses") ? activeLinkStyle : linkStyle}
          >
            Courses
          </Link>
          <Link
            to="/gallery"
            style={isActive("/gallery") ? activeLinkStyle : linkStyle}
          >
            Gallery
          </Link>
          <Link
            to="/contact"
            style={isActive("/contact") ? activeLinkStyle : linkStyle}
          >
            Contact
          </Link>

          <Link
            to="/register"
            style={isActive("/register") ? activeLinkStyle : linkStyle}
          >
            Register
          </Link>
        </Col>

        {/* Right - Location */}
        <Col xs={24} md={6}>
          <Title level={5} style={titleStyle}>
            Location
          </Title>
          <iframe
            title="Google Map"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3886.9252010788255!2d80.19467112574502!3d13.040433040091818!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a5266dc9b400fb9%3A0x48dac2aaa40d16fe!2sCreepys%20Natural%20Care!5e0!3m2!1sen!2sin!4v1740577567333!5m2!1sen!2sin"
            width="100%"
            height="150"
            style={{ border: 0, borderRadius: "8px" }}
            allowFullScreen
            loading="lazy"
          ></iframe>
        </Col>

        {/* Contact Details */}
        <Col xs={24} md={6}>
          <Title level={5} style={titleStyle}>
            Get in Touch With Us
          </Title>
          <Text strong style={textStyle}>
            Creepys Natural Care
          </Text>
          <Text style={textStyle}>
            Plot no. 929, 11th Sector, 69th Street, KK Nagar, Chennai 600078.
          </Text>
          <Text style={textStyle}>
            Opposite street to Naturals beauty salon. Next street to Green Bean
            Super Market.
          </Text>
          <Text style={textStyle}>+91 9042783187</Text>
          <Text style={textStyle}>creepyscosmetics@gmail.com</Text>
        </Col>
      </Row>
    </Footer>
  );
};

// Styles
const footerStyle = {
  background: "#0c0847",
  color: "#fff",
  padding: "40px 60px",
  textAlign: "left",
};

const logoStyle = {
  width: "120px",
  marginBottom: "15px",
};

const titleStyle = {
  color: "#fff",
  fontWeight: "bold",
  marginBottom: "10px",
};

const textStyle = {
  display: "block",
  color: "#ccc",
  fontSize: "14px",
  marginBottom: "8px",
};

const linkStyle = {
  display: "block",
  color: "#ccc",
  textDecoration: "none",
  fontSize: "14px",
  marginBottom: "8px",
  transition: "color 0.3s",
};

const activeLinkStyle = {
  ...linkStyle,

  fontWeight: "bold",
  display: "inline-block",
  borderBottom: "2px solid #1677ff",
  paddingBottom: "2px",
  width: "fit-content",
};

export default CustomFooter;
