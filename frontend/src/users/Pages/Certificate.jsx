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
import { useGetAllUserCoursesQuery } from "../../Slices/UserApi";
import { DownloadOutlined } from "@ant-design/icons";

const Certificate = () => {
  const { data, isLoading, error } = useGetAllUserCoursesQuery();

  if (isLoading)
    return (
      <Row justify="center" style={{ minHeight: "50vh", alignItems: "center" }}>
        <Spin tip="Loading certificates..." />
      </Row>
    );

  if (error)
    return (
      <Row justify="center" style={{ minHeight: "50vh", alignItems: "center" }}>
        <Typography.Text type="danger">
          Failed to load certificates.
        </Typography.Text>
      </Row>
    );

  const certificates =
    data?.purchases
      ?.map((purchase) =>
        purchase.courses.map((courseItem) => ({
          key: courseItem.course._id,
          courseName: courseItem.course.course_title,
          status: purchase.isPaid ? "Completed" : "Pending",
          certificateUrl: purchase.user?.certificate || null,
          issuedDate: purchase.paymentDate
            ? new Date(purchase.paymentDate).toLocaleDateString()
            : "N/A",
        }))
      )
      .flat() || [];

  const handleDownload = (certificateUrl, certificateName) => {
    if (!certificateUrl) {
      message.warning("Certificate download is not available.");
      return;
    }

    const link = document.createElement("a");
    link.href = certificateUrl;
    link.download = certificateName || "certificate.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns = [
    {
      title: "Course Name",
      dataIndex: "courseName",
      key: "courseName",
      responsive: ["xs", "sm", "md", "lg"],
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      responsive: ["xs", "sm", "md", "lg"],
    },
    {
      title: "Issued On",
      dataIndex: "issuedDate",
      key: "issuedDate",
      responsive: ["xs", "sm", "md", "lg"],
    },
    {
      title: "Certificate",
      dataIndex: "certificateUrl",
      key: "certificateUrl",
      render: (url, record) =>
        url ? (
          <Button
            type="primary"
            icon={<DownloadOutlined />}
            onClick={() => handleDownload(url, record.courseName)}
          >
            Download
          </Button>
        ) : (
          <Typography.Text type="secondary">Not Available</Typography.Text>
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
        {certificates.length > 0 ? (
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
