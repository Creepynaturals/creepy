import React from "react";
import { useParams } from "react-router-dom";
import { useGetPaymentHistoryQuery } from "../../Slices/UserApi";
import { Table, Tag, Spin, Alert, Image } from "antd";
import { AlignCenter } from "lucide-react";

const UserPayments = () => {
  const { userId } = useParams();
  const { data, error, isLoading } = useGetPaymentHistoryQuery(userId);

  console.log("User ID:", userId);
  console.log("Payment Data:", data);

  const columns = [
    {
      title: "Status",
      dataIndex: "status",
      align: "center",
      key: "status",
      render: (status) => (
        <Tag color={status === "Completed" ? "green" : "red"}>
          {status}
        </Tag>
      ),
      responsive: ["xs", "sm", "md", "lg"], 
    },
    {
      title: "Payment Method",
      dataIndex: "method",
      align: "center",
      key: "method",
      responsive: ["xs","sm", "md", "lg"], 
    },
    {
      title: "Amount (INR)",
      dataIndex: "amount",
      align: "center",
      key: "amount",
      render: (amount) => `₹${amount}`,
    },
    {
      title: "Courses",
      dataIndex: "courses",
      align: "center",
      key: "courses",
      render: (courses) => (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", justifyContent: "center" }}>
          {courses.map((course) => (
            <div key={course.key} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Image width={40} height={40} src={course.image} alt="Course" />
              <span>{course.title}</span>
            </div>
          ))}
        </div>
      ),
    },
    {
      title: "Payment Date",
      dataIndex: "paymentDate",
      align: "center",
      key: "paymentDate",
      render: (date) => new Date(date).toLocaleDateString(),
    },
  ];

  // Transform API data for Ant Design Table
  const tableData = data?.payments?.map((payment) => ({
    key: payment._id,
    status: payment.payment?.status || "Pending",
    method: payment.payment?.method || "Offline",
    amount: payment.amount,
    courses: payment.courses.map((c) => ({
      key: c.course._id,
      image: c.course.course_image,
      title: c.course.course_title,
    })),
    paymentDate: payment.paymentDate,
  }));

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4 text-center">Payment History</h1>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center">
          <Spin size="large" />
        </div>
      )}

      {/* Error State */}
      {error && (
        <Alert
          message="Error"
          description={error?.data?.message || "Something went wrong"}
          type="error"
          showIcon
          className="mb-4"
        />
      )}

      {/* Payment History Table */}
      {data?.payments?.length > 0 ? (
        <Table
          columns={columns}
          dataSource={tableData}
          pagination={{ pageSize: 5 }}
          scroll={{ x: true }} // Enables horizontal scrolling on small screens
        />
      ) : (
        !isLoading && <p className="text-center text-gray-600">No payment history found.</p>
      )}
    </div>
  );
};

export default UserPayments;
