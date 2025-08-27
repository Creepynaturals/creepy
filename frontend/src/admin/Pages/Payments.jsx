import { useState, useEffect } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  message,
  Row,
  Col,
  Space,
  Typography,
  Empty,
  Tabs,
  Grid,
  Input as AntInput,
  Alert
} from "antd";
import { DownloadOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";
import {
  useGetAllCoursesQuery,
  useOfflineBookingsMutation,
  useGetAllPaymentsQuery,
  useManagedownloadCsvMutation,
  useChangePaymentStatusMutation
} from "../../../../frontend/src/Slices/AdminApi";
import moment from "moment";
import PaymentStatusCards from "../../../../frontend/src/admin/Components/PaymentStatusCard";

const { Title } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;
const { useBreakpoint } = Grid;

const Payments = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const { data: courses } = useGetAllCoursesQuery();
  const [offlineBookings] = useOfflineBookingsMutation();
  const { data: paymentData } = useGetAllPaymentsQuery();
  console.log(paymentData, "data");
  const [activeTab, setActiveTab] = useState("all");
  const [selectedPrice, setSelectedPrice] = useState("");
  const [downloadCsv, { isLoading }] = useManagedownloadCsvMutation();
  const screens = useBreakpoint();
  const [searchText, setSearchText] = useState("");
  const [dateRange, setDateRange] = useState([]);

  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [selectedAction, setSelectedAction] = useState("complete");
  const [payments, setPayments] = useState([]);

  const [changePaymentStatus, { isLoadingpay }] = useChangePaymentStatusMutation();
  const [alert, setAlert] = useState({ type: "", message: "" });

  const handleConfirmStatusChange = async () => {
    try {
      await changePaymentStatus({
        userEmail: selectedPayment?.user?.email,
        action: selectedAction,
        razorpayOrderId: selectedPayment?.payment?.razorpayOrderId
      }).unwrap();


      setPayments(prev => prev.filter(p => p._id !== selectedPayment._id));

      setStatusModalVisible(false);
      setAlert({ type: "success", message: "Payment status updated successfully" });
    } catch (err) {
      setAlert({ type: "error", message: "Payment may not have been completed" });
      console.error("Failed to update status:", err);
      setStatusModalVisible(false);
    }
  };


  const handleCourseChange = (courseId) => {
    const selectedCourse = courses?.courses?.find(
      (course) => course._id === courseId
    );
    if (selectedCourse) {
      setSelectedPrice(selectedCourse.price);
      form.setFieldsValue({ price: selectedCourse.price });
    } else {
      setSelectedPrice("");
      form.setFieldsValue({ price: "" });
    }
  };

  const handleAddPayment = async () => {
    try {
      const values = await form.validateFields();

      console.log(values, "values");

      const payload = {
        email: values.email,
        paymentDate: values.date.format("YYYY-MM-DD"),
        amount: values.price,
        courseId: Array.isArray(values.course)
          ? values.course
          : [values.course],
        paymentMethod: values.paymentType,
        transactionId: values.transactionId,
      };

      await offlineBookings(payload).unwrap();
      message.success("Offline payment added successfully!");
      setModalVisible(false);
      form.resetFields();
    } catch (error) {
      console.error("Error adding payment:", error);
      message.error(error?.data?.message || "Enter all Input Fields.");
    }
  };

  const handleSearch = (e) => {
    setSearchText(e.target.value);
  };

  const handleDateRangeChange = (dates) => {
    setDateRange(dates);
  };

  const handleDownload = async () => {
    try {
      const fileBlob = await downloadCsv().unwrap();

      if (!(fileBlob instanceof Blob)) {
        throw new Error("Invalid file format");
      }

      const url = window.URL.createObjectURL(fileBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "payments.csv";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      message.error(error.message || "Download failed. Please try again.");
    }
  };

  const filteredPayments = paymentData?.payments?.filter((p) => {
    const paymentStatus = p?.payment?.status || p?.offline_payment?.status;
    const paymentDate = moment(p.paymentDate);

    // Search filter
    const matchesSearch =
      p.user?.username?.toLowerCase().includes(searchText.toLowerCase()) ||
      p.user?.email?.toLowerCase().includes(searchText.toLowerCase()) ||
      p.amount?.toString().includes(searchText) ||
      p.bookingType?.toLowerCase().includes(searchText.toLowerCase()) ||
      (p.bookingType === "Online"
        ? p.payment?.method?.toLowerCase().includes(searchText.toLowerCase())
        : p.offline_payment?.method?.toLowerCase().includes(searchText.toLowerCase())) ||
      (p.bookingType === "Offline"
        ? p.offline_payment?.transactionId?.toLowerCase().includes(searchText.toLowerCase())
        : p.payment?.razorpayPaymentId?.toLowerCase().includes(searchText.toLowerCase()));

    // Date range filter - handle cases where dateRange is null/undefined/empty
    const matchesDateRange =
      !dateRange ||
      dateRange.length === 0 ||
      (dateRange[0] && dateRange[1] &&
        paymentDate.isSameOrAfter(dateRange[0], 'day') &&
        paymentDate.isSameOrBefore(dateRange[1], 'day'));

    return (activeTab === "all" || paymentStatus?.toLowerCase() === activeTab) &&
      (searchText === "" || matchesSearch) &&
      matchesDateRange;
  }) || [];


  console.log(filteredPayments, "pay");
  const baseColumns = [
    {
      title: "S.No",
      key: "serialNumber",
      align: "center",
      width: 80,
      render: (text, record, index) => index + 1,
    },
    {
      title: "User Name",
      dataIndex: ["user", "username"], // still keeps sorting/filtering aligned
      key: "username",
      align: "center",
      render: (_, record) => {
        if (record.guestDetails) {
          return record.guestDetails.name || "Guest";
        }
        return record.user?.username || "N/A";
      },
    },
    {
      title: "Email",
      dataIndex: ["user", "email"],
      key: "email",
      align: "center",
      render: (_, record) => {
        if (record.guestDetails) {
          return record.guestDetails.email || "N/A";
        }
        return record.user?.email || "N/A";
      },
    },

    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
      align: "center",

      render: (amount, record) => `${record.currency} ${amount}`,
    },
    {
      title: "Booking Type",
      dataIndex: "bookingType",
      key: "bookingType",
      align: "center",
    },
    {
      title: "Course Type",
      dataIndex: "course_type",
      key: "course_type",
      align: "center",
    },
    {
      title: "Payment Method",
      key: "paymentMethod",
      align: "center",

      render: (_, record) => {
        if (record.bookingType === "Online") {
          return record.payment?.method || "N/A";
        } else if (record.bookingType === "Offline") {
          return record.offline_payment?.method || "N/A";
        }
        return "N/A";
      },
    },
    {
      title: "Payment Status",
      key: "paymentStatus",
      align: "center",

      render: (_, record) => {
        if (record.bookingType === "Online") {
          return record.payment?.status || "Pending";
        } else if (record.bookingType === "Offline") {
          return record.offline_payment?.status || "Pending";
        }
        return "Pending";
      },
    },
    {
      title: "Transaction ID",
      key: "transactionId",
      align: "center",

      render: (_, record) =>
        record.bookingType === "Offline"
          ? record.offline_payment?.transactionId || "N/A"
          : record.payment?.razorpayPaymentId || "N/A",
    },
    {
      title: "Payment Date",
      dataIndex: "paymentDate",
      align: "center",
      key: "paymentDate",
      render: (date) =>
        date ? moment(date).format("YYYY-MM-DD HH:mm") : "N/A",
    },

  ];

  const changeStatusColumn = {
    title: "Change Status",
    key: "changeStatus",
    align: "center",
    render: (_, record) => (
      <Button
        type="primary"
        style={{
          backgroundColor: "#006d75",
          borderColor: "#006d75",
        }}
        onClick={() => {
          setSelectedPayment(record);
          setStatusModalVisible(true);
        }}
      >
        Change Status
      </Button>
    ),
  };

  const columns =
    activeTab === "pending"
      ? [
        ...baseColumns.slice(0, 9),
        changeStatusColumn,
        ...baseColumns.slice(9),
      ]
      : baseColumns;

  useEffect(() => {
    if (alert.message) {
      const timer = setTimeout(() => setAlert({ type: "", message: "" }), 3000);
      return () => clearTimeout(timer);
    }
  }, [alert]);


  return (
    <div style={{ width: "100%", padding: "20px" }}>
      <PaymentStatusCards />

      {/* Buttons Section */}
      <Row
        justify="space-between"
        align="middle"
        style={{ marginTop: 16, flexWrap: "wrap" }}
      >
        <Col></Col>
        <Col>
          <Space direction={screens.xs ? "vertical" : "horizontal"} size="middle">
            {/* Search Input */}
            <AntInput
              placeholder="Search payments..."
              prefix={<SearchOutlined />}
              onChange={handleSearch}
              style={{ width: 200 }}
              allowClear
            />

            <DatePicker.RangePicker
              onChange={handleDateRangeChange}
              value={dateRange}
              placeholder={['Start date', 'End date']}
              style={{ width: 250 }}
              disabledDate={(current) => current && current > moment().endOf('day')}
            />

            <Button icon={<DownloadOutlined />} onClick={handleDownload}>
              Download
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setModalVisible(true)}
              style={{
                backgroundColor: "#006d75",
                borderColor: "#006d75",
              }}
            >
              Add Payment
            </Button>
          </Space>
        </Col>
      </Row>
      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <TabPane tab="All Payments" key="all" />
        <TabPane tab="Completed" key="completed" />
        <TabPane tab="Failed" key="failed" />
        <TabPane tab="Pending" key="pending" />
      </Tabs>

      {/* Table or Empty Placeholder */}
      {filteredPayments?.length > 0 ? (
        <Table
          columns={columns}
          dataSource={filteredPayments}
          rowKey="_id"
          scroll={{ x: "max-content" }}
        />
      ) : (
        <Empty description="No payments available" />
      )}

      {/* Modal for Adding Offline Payment */}
      <Modal
        title="Add Offline Payment"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="email"
                label="User Email"
                rules={[{ required: true, message: "Email is required" }]}
              >
                <Input placeholder="User Email" />
              </Form.Item>
              <Form.Item
                name="course"
                label="Course"
                rules={[{ required: true, message: "Course is required" }]}
              >
                <Select
                  placeholder="Select a course"
                  onChange={handleCourseChange}
                >
                  {courses?.courses?.map((item) => (
                    <Option key={item._id} value={item._id}>
                      {item.course_title} - ₹{item.price}{" "}
                      {/* Show price in dropdown */}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item
                name="date"
                label="Payment Date"
                rules={[{ required: true, message: "Date is required" }]}
              >
                <DatePicker
                  style={{ width: "100%" }}
                  format="DD/MM/YYYY"
                  disabledDate={(current) => {
                    return current && current < moment().endOf('day').subtract(1, 'day');
                  }}
                  placeholder="Select payment date"
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item
                name="paymentType"
                label="Payment Method"
                rules={[
                  { required: true, message: "Payment method is required" },
                ]}
              >
                <Select placeholder="Select Payment Method">
                  <Option value="Cash">Cash</Option>
                  <Option value="Bank Transfer">Bank Transfer</Option>
                  <Option value="Cheque">Cheque</Option>
                </Select>
              </Form.Item>
              <Form.Item
                name="transactionId"
                label="Transaction ID"
                rules={[
                  { required: true, message: "Transaction ID is required" },
                ]}
              >
                <Input placeholder="Transaction ID" />
              </Form.Item>
              <Form.Item
                name="price"
                label="Amount (INR)"
                rules={[
                  { required: true, message: "Price is required" },
                  {
                    validator: (_, value) =>
                      value > 0
                        ? Promise.resolve()
                        : Promise.reject('Amount must be greater than 0')
                  }
                ]}
              >
                <Input
                  type="number"
                  prefix="₹"
                  placeholder="Enter amount"
                  min={0}
                  step="any"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* Buttons */}
          <Row justify="end">
            <Space>
              <Button onClick={() => setModalVisible(false)}>Cancel</Button>
              <Button
                type="primary"
                onClick={handleAddPayment}
                style={{
                  backgroundColor: "#006d75",
                  borderColor: "#006d75",
                }}
              >
                Submit Payment
              </Button>
            </Space>
          </Row>
        </Form>
      </Modal>

      {/* modal for change status */}
      <Modal
        title="Update Payment Status"
        open={statusModalVisible}
        onCancel={() => setStatusModalVisible(false)}
        footer={null}
      >
        {selectedPayment ? (
          console.log(selectedPayment, "selectedPayment"),
          <div>
            <Typography><strong>User:</strong> {selectedPayment?.user?.username || "N/A"}</Typography>
            <Typography><strong>Email:</strong> {selectedPayment?.user?.email || "N/A"}</Typography>
            <Typography><strong>Amount:</strong> {selectedPayment?.currency} {selectedPayment?.amount}</Typography>
            <Typography><strong>Booking Type:</strong> {selectedPayment?.bookingType}</Typography>
            <Typography><strong>Current Status:</strong>
              {selectedPayment.bookingType === "Online"
                ? selectedPayment.payment?.status
                : selectedPayment.offline_payment?.status}
            </Typography>
            <Typography><strong>Payment Id:</strong> {selectedPayment?.payment?.razorpayOrderId}</Typography>

            <Typography style={{ marginTop: 16, marginBottom: 16 }}>
              Are you sure you want to change this payment’s status to
              <strong style={{ color: "green" }}> Completed</strong>?
            </Typography>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <Button onClick={() => setStatusModalVisible(false)}>
                Cancel
              </Button>
              <Button
                variant="contained"
                sx={{
                  backgroundColor: selectedAction === "complete" ? "#2e7d32" : "#d32f2f",
                  "&:hover": {
                    backgroundColor: selectedAction === "complete" ? "#1b5e20" : "#b71c1c",
                  },
                }}
                onClick={handleConfirmStatusChange}
              >
                Confirm
              </Button>
            </div>
          </div>
        ) : (
          <p>No payment selected</p>
        )}
      </Modal>

      {/* alert message */}
      <div>
        {alert.message && (
          <Alert
            message={alert.message}
            type={alert.type}
            showIcon
            closable
            onClose={() => setAlert({ type: "", message: "" })}
            style={{
              width: 400,
              position: "fixed",
              top: 70,
              right: 20,
              zIndex: 1000
            }}
          />
        )}
      </div>

    </div>
  );
};

export default Payments;