import { Table, Button, message, Spin, Empty } from "antd";
import { useGetAllUserCoursesQuery } from "../../Slices/UserApi"; // Import your API hook
import { DownloadOutlined } from "@ant-design/icons";

const Certificate = () => {
  const { data, isLoading, error } = useGetAllUserCoursesQuery();

  if (isLoading) return <Spin tip="Loading certificates..." />;
  if (error) return <p>Failed to load certificates.</p>;


  const certificates =
    data?.purchases
      ?.map((purchase) => {
        return purchase.courses.map((courseItem) => ({
          key: courseItem.course?._id,
          courseName: courseItem.course.course_title,
          status: purchase.isPaid ? "Completed" : "Pending",
          certificateUrl: purchase?.user?.certificate || null, // Assuming certificate URL is under `user.certificate`
          issuedDate: purchase.paymentDate
            ? new Date(purchase.paymentDate).toLocaleDateString()
            : "N/A",
        }));
      })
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
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
    },
    {
      title: "Issued On",
      dataIndex: "issuedDate",
      key: "issuedDate",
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
          "Not Available"
        ),
    },
  ];

  return (
    <div>
      <h1>My Certificates</h1>
      <Table
        dataSource={certificates}
        columns={columns}
        pagination={{ pageSize: 5 }}
      />
    </div>
  );
};

export default Certificate;
