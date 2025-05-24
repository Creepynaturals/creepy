import React from "react";
import { useParams } from "react-router-dom";
import { useGetPaymentHistoryQuery } from "../../../../frontend/src/Slices/UserApi";
import { Table, Tag, Spin, Alert, Image, Empty } from "antd";
import { AlignCenter } from "lucide-react";
import moment from "moment"

const UserPayments = () => {
  const { data, error, isLoading } = useGetPaymentHistoryQuery();

  console.log("Payment Data:", data);

  const columns = [
    {
      title: "Status",
      dataIndex: "status",
      align: "center",
      key: "status",
      render: (status) => {
        let color = "red";
        if (status === "Completed") color = "green";
        else if (status === "Pending") color = "orange";
        else if (status === "Abandoned") color = "red";
        
        return <Tag color={color}>{status}</Tag>;
      },
      responsive: ["xs", "sm", "md", "lg"],
    },
    {
      title: "Payment Mode",
      dataIndex: "bookingDetails",
      align: "center",
      key: "bookingDetails",
      render: ({ bookingType, method }) => (
        <div>
          <div style={{ fontWeight: "bold" }}>{bookingType}</div>
          <div style={{ color: "#888", fontSize: "12px" }}>
            {method || 'N/A'}
          </div>
        </div>
      ),
      responsive: ["xs", "sm", "md", "lg"],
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
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            justifyContent: "center",
          }}
        >
          {courses.map((course) => (
            <div
              key={course.key}
              style={{ display: "flex", alignItems: "center", gap: "8px" }}
            >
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
      render: (date) => date,
    },
  ];

  const tableData = data?.payments?.map((payment) => {
    // Get the correct status and method based on booking type
    let status, method;
    
    if (payment.bookingType === "Online") {
      status = payment.payment?.status || "Pending";
      method = payment.payment?.method || "Online";
    } else {
      status = payment.offline_payment?.status || "Pending";
      method = payment.offline_payment?.method || "Cash";
    }

    return {
      key: payment._id,
      status: status,
      bookingDetails: {
        bookingType: payment.bookingType,
        method: method
      },
      amount: payment.amount,
      currency: payment.currency || "INR",
      courses: payment.courses.map((c) => ({
        key: c?.course?._id,
        image: c?.course?.course_image,
        title: c?.course?.course_title,
      })),
      paymentDate: moment(payment.paymentDate).format("DD MMM YYYY, h:mm A"),
    };
  });

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4 text-center">
        Payment History
      </h1>

      {isLoading && (
        <div className="flex justify-center">
          <Spin size="large" />
        </div>
      )}

      {error && (
        <Alert
          message="Error"
          description={error?.data?.message || "Something went wrong"}
          type="error"
          showIcon
          className="mb-4"
        />
      )}

      {data?.payments?.length > 0 ? (
        <Table
          columns={columns}
          dataSource={tableData}
          pagination={{ pageSize: 9 }}
          scroll={{ x: true }}
        />
      ) : (
        !isLoading && <Empty description="No payments found" />
      )}
    </div>
  );
};

export default UserPayments;