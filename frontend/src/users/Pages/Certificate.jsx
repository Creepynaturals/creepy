import {
  Table,
  Button,
  message,
  Spin,
  Empty,
  Typography,
  Row,
  Col,
} from "antd";
import { useGetAllCertificatesQuery } from "../../../../frontend/src/Slices/UserApi";
import { useSelector } from "react-redux";
import { DownloadOutlined } from "@ant-design/icons";

const Certificate = () => {
  const { data, isLoading, error } = useGetAllCertificatesQuery();
  const certificates = data?.certificates || [];
  const { userInfo } = useSelector((state)=>state.userAuth)

  const handleDownload = (certificateBase64, certificateName) => {
    if (!certificateBase64 || !certificateBase64.startsWith("data:application/pdf")) {
      message.warning("Certificate download is not available.");
      return;
    }
  
    // Convert Base64 to Blob
    const byteCharacters = atob(certificateBase64.split(",")[1]);
    const byteNumbers = new Array(byteCharacters.length).fill().map((_, i) => byteCharacters.charCodeAt(i));
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: "application/pdf" });
  
    // Create a temporary URL and trigger download
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${userInfo.username}-certificate.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  

  const columns = [
    {
      title: "Course Name",
      key: "course_title",
      render: (_, record) => record.courseId?.course_title || "N/A", // Handle missing data
      responsive: ["xs", "sm", "md", "lg"],
    },
    {
      title: "Issued On",
      dataIndex: "issuedAt",
      key: "issuedAt",
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: "Certificate",
      dataIndex: "certificate",
      key: "certificate",
      render: (certificate, record) =>
        certificate ? (
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            style={{backgroundColor: "#006d75"}}
            onClick={() => handleDownload(certificate, record.courseId?.course_title)}
          >
            Download
          </Button>
        ) : (
          "Not Available"
        ),
    },
  ];
  

  return (
    <Row justify="center" style={{ padding: "20px", minHeight: "100vh" }}>
      <Col xs={24} sm={20} md={18} lg={16} xl={12}>
        <Typography.Title
          level={2}
          style={{ textAlign: "center", marginBottom: "20px" }}
        >
          My Certificates
        </Typography.Title>
        {isLoading ? (
          <Row justify="center">
            <Spin tip="Loading certificates..." />
          </Row>
        ) : error ? (
          <Row justify="center">
            <Typography.Text type="danger">
              Failed to load certificates.
            </Typography.Text>
          </Row>
        ) : certificates.length > 0 ? (
          <Table
            dataSource={certificates}
            columns={columns}
            pagination={{ pageSize: 5 }}
            scroll={{ x: "max-content" }}
          />
        ) : (
          <Empty description="No certificates available" />
        )}
      </Col>
    </Row>
  );
};

export default Certificate;
