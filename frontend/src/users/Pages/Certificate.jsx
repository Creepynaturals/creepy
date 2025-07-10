import {
  Table,
  Button,
  message,
  Spin,
  Empty,
  Typography,
} from "antd";
import { useGetAllCertificatesQuery } from "../../../../frontend/src/Slices/UserApi";
import { useSelector } from "react-redux";
import { DownloadOutlined } from "@ant-design/icons";
import dayjs from "dayjs";


const Certificate = () => {
  const { data, isLoading, error } = useGetAllCertificatesQuery();
  const certificates = (data?.certificates || []).sort(
    (a, b) => new Date(b.issuedAt) - new Date(a.issuedAt)
  );
  const { userInfo } = useSelector((state) => state.userAuth)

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
      title: "S.No",
      dataIndex: "serialNumber",
      align: "center",
      key: "serialNumber",
      width: 80,
      render: (text, record, index) => index + 1,
    },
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
      render: (date) => dayjs(date).format("DD/MM/YY"),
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
            style={{ backgroundColor: "#006d75" }}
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
    <div className="p-4 max-w-5xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4 text-center">
        My Certificates
      </h1>

      {isLoading && (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '300px'
        }}>
          <Spin size="large" />
        </div>
      )}

      {error && (
        <div className="flex justify-center">
          <Typography.Text type="danger">
            Failed to load certificates.
          </Typography.Text>
        </div>
      )}

      {certificates.length > 0 ? (
        <Table
          dataSource={certificates}
          columns={columns}
          pagination={{ pageSize: 5 }}
          scroll={{ x: true }}
        />
      ) : (
        !isLoading && <Empty description="No certificates available" />
      )}
    </div>
  );
};

export default Certificate;