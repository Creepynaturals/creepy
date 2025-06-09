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
      title: "S.No",
      dataIndex: "serialNumber",
      align: "center",
      key: "serialNumber",
      width: 80,
      render: (text, record, index) => index + 1,
    },
    {
      title: "Course Name",
      dataIndex: "courses",
      align: "left",
      key: "courses",
      render: (courses) => (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-start",
            gap: "8px",
            justifyContent: "left",
            maxWidth: "300px"
          }}
        >
          {courses.map((course, index) => (
            <React.Fragment key={course.key}>
              <div
                style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  gap: "6px",
                  whiteSpace: "nowrap",
                  // Force line break after every 2 courses
                  ...(index > 0 && index % 2 === 0 ? { 
                    flexBasis: "100%", 
                    marginTop: "4px" 
                  } : {})
                }}
              >
                <Image 
                  width={40} 
                  height={40} 
                  src={course.image} 
                  alt="Course"
                  style={{ borderRadius: "4px" }}
                />
                <span style={{ fontSize: "14px", fontWeight: "500" }}>
                  {course.title}
                </span>
              </div>
            </React.Fragment>
          ))}
        </div>
      ),
    },
    {
      title: "Amount (INR)",
      dataIndex: "amount",
      align: "center",
      key: "amount",
      render: (amount) => `₹${amount}`,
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
      title: "Payment Date",
      dataIndex: "paymentDate",
      align: "center",
      key: "paymentDate",
      render: (date) => date,
    }
  ];

  const tableData = data?.payments
    ?.map((payment) => {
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
        bookingDetails: {
          bookingType: payment.bookingType,
          method: method
        },
        status: status,
        amount: payment.amount,
        currency: payment.currency || "INR",
        courses: payment.courses.map((c) => ({
          key: c?.course?._id,
          image: c?.course?.course_image,
          title: c?.course?.course_title,
        })),
        paymentDate: moment(payment.paymentDate).format("DD MMM YYYY, h:mm A"),
        // Add raw date for sorting
        rawPaymentDate: moment(payment.paymentDate)
      };
    })
    // Sort by payment date in descending order (most recent first)
    ?.sort((a, b) => b.rawPaymentDate - a.rawPaymentDate);

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4 text-center">
        Payment History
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