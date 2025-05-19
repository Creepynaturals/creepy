import { React, useEffect } from "react";
import { Layout, Row, Col, Typography, Space } from "antd";
import { Link, useLocation } from "react-router-dom";
import {
  InstagramFilled,
  FacebookFilled,
  YoutubeFilled,
  XOutlined,
} from "@ant-design/icons";
import { useGetCompanyDetailsUserQuery } from "../../../../frontend/src/Slices/UserApi";

const { Footer } = Layout;
const { Title, Text } = Typography;

const CustomFooter = () => {
  const location = useLocation();
  const { data: companyDetails, isLoading } = useGetCompanyDetailsUserQuery();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const isActive = (path) => location.pathname === path;

  return (
    <Footer style={footerStyle}>
      <Row gutter={[24, 32]} justify="space-between">
        <Col xs={24} sm={24} md={12} lg={6} xl={6}>
          <div style={columnStyle}>
            {!isLoading && companyDetails && (
              <>
                <img 
                  src={companyDetails.logo_url || "/Creepy-logo.png"} 
                  alt={`${companyDetails.company_name} Logo`} 
                  style={logoStyle} 
                />
                <Title level={5} style={titleStyle}>
                  {companyDetails.company_name || "Creepy's Natural Care"}
                </Title>
                <Text style={textStyle}>
                  {companyDetails.description || 
                    "A certified training center offering hands-on classes in natural cosmetic formulation, including soap making, skincare, and hair care. Based in Chennai and focused on empowering individuals through herbal beauty education."}
                </Text>
              </>
            )}
          </div>

          <div></div>
        </Col>

        <Col xs={24} sm={12} md={6} lg={4} xl={4}>
          <div style={columnStyle}>
            <Title level={5} style={titleStyle}>
              Quick Links
            </Title>
            <Space direction="vertical" size={12} style={{ width: "100%" }}>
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
                to="/blog"
                style={isActive("/blog") ? activeLinkStyle : linkStyle}
              >
                Blog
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
            </Space>
          </div>
        </Col>

        <Col xs={24} sm={24} md={12} lg={6} xl={6}>
          <div style={columnStyle}>
            <Title level={5} style={titleStyle}>
              Location
            </Title>
            <div style={mapContainerStyle}>
              <iframe
                title="Google Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3886.9317220639055!2d80.19282811094023!3d13.040018013320898!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a5266dc9b400fb9%3A0x48dac2aaa40d16fe!2sCreepys%20Natural%20Care!5e0!3m2!1sen!2sin!4v1741245025896!5m2!1sen!2sin"
                width="100%"
                height="250"
                style={{ border: 0, borderRadius: "8px" }}
                allowFullScreen
                loading="lazy"
              ></iframe>
            </div>
          </div>
        </Col>

        <Col xs={24} sm={12} md={12} lg={6} xl={6}>
          <div style={columnStyle}>
            <Title level={5} style={titleStyle}>
              Get in Touch With Us
            </Title>
            <Space size="middle" style={{ marginTop: 16 }}>
              <a
                href="https://www.instagram.com/creepysnaturalcare/#"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#E1306C", fontSize: "20px" }}
              >
                <InstagramFilled />
              </a>
              <a
                href="https://www.facebook.com/creepysnaturalcare/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#4267B2", fontSize: "20px" }}
              >
                <FacebookFilled />
              </a>
              <a
                href="https://www.youtube.com/@creepysnaturalcare8561"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#FF0000", fontSize: "20px" }}
              >
                <YoutubeFilled />
              </a>
              <a
                href="https://x.com/kavithaakn"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#FF0000", fontSize: "20px" }}
              >
                <XOutlined />
              </a>
            </Space>
            {!isLoading && companyDetails && (
              <Space direction="vertical" size={4} style={{ width: "100%" }}>
                <Text style={textStyle}>{companyDetails.company_name || "Creepy's Natural Care"}</Text>
                <Text style={textStyle}>
                  {companyDetails.address || 
                    "933, Nutech Court Apartment, Flat C, 11th Sector, 69th Street, KK Nagar, Chennai 600078"}
                </Text>
                <Text style={textStyle}>
                  {companyDetails.mobile_number || "+91 9042783187"}
                </Text>
                <Space direction="vertical" size={2} style={{ width: "100%" }}>
                  <a
                    href={`mailto:${companyDetails.primary_email || "info@creepysnaturalcareacademy.com"}`}
                    style={emailLinkStyle}
                  >
                    {companyDetails.primary_email || "info@creepysnaturalcareacademy.com"}
                  </a>
                  <a
                    href={`mailto:${companyDetails.secondary_email || "admin@creepysnaturalcareacademy.com"}`}
                    style={emailLinkStyle}
                  >
                    {companyDetails.secondary_email || "admin@creepysnaturalcareacademy.com"}
                  </a>
                </Space>
              </Space>
            )}
          </div>
        </Col>
      </Row>

      <Row
        justify="center"
        style={{
          marginTop: "32px",
          borderTop: "1px solid #08979c",
          paddingTop: "16px",
        }}
      >
        <Col xs={24}>
          <Text style={{ ...textStyle, textAlign: "center", display: "block" }}>
            © {new Date().getFullYear()} {!isLoading && companyDetails ? companyDetails.company_name : "Creepy's Natural Care"}. All Rights
            Reserved.
          </Text>
        </Col>
      </Row>
    </Footer>
  );
};

const footerStyle = {
  background: "#006d75",
  color: "white",
  padding: "40px 40px 20px",
  textAlign: "left",
};

const columnStyle = {
  height: "100%",
  display: "flex",
  flexDirection: "column",
};

const mapContainerStyle = {
  width: "100%",
  marginTop: "8px",
};

const logoStyle = {
  width: "140px",
  maxWidth: "100%",
  marginBottom: "15px",
  padding: "10px",
  borderRadius: "8px",
};

const titleStyle = {
  color: "#FFB800",
  fontWeight: "bold",
  marginBottom: "14px",
};

const textStyle = {
  color: "white",
  fontSize: "14px",
};

const linkStyle = {
  color: "white",
  textDecoration: "none",
  fontSize: "14px",
  transition: "color 0.3s",
  "&:hover": {
    color: "#fff",
  },
};

const activeLinkStyle = {
  color: "#FFB800",
  fontWeight: "bold",
  textDecoration: "none",
  fontSize: "14px",
  display: "inline-block",
  paddingBottom: "2px",
};

const emailLinkStyle = {
  color: "white",
  fontSize: "14px",
  textDecoration: "none",
  transition: "color 0.3s",
  "&:hover": {
    color: "#1677ff",
  },
};

export default CustomFooter;