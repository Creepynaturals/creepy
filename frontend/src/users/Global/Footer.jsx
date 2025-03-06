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
      <Row gutter={[24, 24]} justify="center">
        {/* Left - Brand Details */}
        <Col xs={24} sm={12} md={8} lg={6}>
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
        <Col xs={12} sm={12} md={6} lg={4}>
          <Title level={5} style={titleStyle}>
            Quick Links
          </Title>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <Link to="/" style={isActive("/") ? activeLinkStyle : linkStyle}>
              Home
            </Link>
            <Link to="/about" style={isActive("/about") ? activeLinkStyle : linkStyle}>
              About Us
            </Link>
            <Link to="/courses" style={isActive("/courses") ? activeLinkStyle : linkStyle}>
              Courses
            </Link>
            <Link to="/gallery" style={isActive("/gallery") ? activeLinkStyle : linkStyle}>
              Gallery
            </Link>
            <Link to="/contact" style={isActive("/contact") ? activeLinkStyle : linkStyle}>
              Contact
            </Link>
            <Link to="/register" style={isActive("/register") ? activeLinkStyle : linkStyle}>
              Register
            </Link>
          </div>
        </Col>

        {/* Right - Location */}
        <Col xs={24} sm={12} md={8} lg={6}>
          <Title level={5} style={titleStyle}>
            Location
          </Title>
          <iframe
            title="Google Map"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3886.9317220639055!2d80.19282811094023!3d13.040018013320898!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a5266dc9b400fb9%3A0x48dac2aaa40d16fe!2sCreepys%20Natural%20Care!5e0!3m2!1sen!2sin!4v1741245025896!5m2!1sen!2sin"
            width="100%"
            height="150"
            style={{ border: 0, borderRadius: "8px" }}
            allowFullScreen
            loading="lazy"
          ></iframe>
        </Col>

        {/* Contact Details */}
        <Col xs={24} sm={12} md={8} lg={6}>
          <Title level={5} style={titleStyle}>
            Get in Touch With Us
          </Title>
          <Text strong style={textStyle}>Creepys Natural Care</Text>
          <Text style={textStyle}>
            933, Nutech Court Apartment, Flat C, 11th Sector, 69th Street, KK Nagar, Chennai 600078
          </Text>
          <Text style={textStyle}>
            Opposite street to Naturals beauty salon. Next street to Green Bean Super Market.
          </Text>
          <Text style={textStyle}>+91 9042783187</Text>
          <div>
            <a href="mailto:info@creepysnaturalcareacademy.com" style={emailLinkStyle}>
              info@creepysnaturalcareacademy.com
            </a>
            <a href="mailto:admin@creepysnaturalcareacademy.com" style={emailLinkStyle}>
              admin@creepysnaturalcareacademy.com
            </a>
          </div>
        </Col>
      </Row>
    </Footer>
  );
};

// Styles
const footerStyle = {
  background: "#0c0847",
  color: "#fff",
  padding: "40px 20px",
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
  marginBottom: "6px",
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

const emailLinkStyle = {
  display: "block",
  color: "#ccc",
  fontSize: "14px",
  textDecoration: "none",
  marginBottom: "6px",
  transition: "color 0.3s",
};

export default CustomFooter;
