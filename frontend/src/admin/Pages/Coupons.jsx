import { useState } from "react";
import {
  Table,
  Button,
  Modal,
  message,
  Row,
  Col,
  Space,
  Typography,
  Empty,
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import {
  useGetCouponsQuery,
  useDeleteCouponMutation,
} from "../../../../frontend/src/Slices/AdminApi";
import AddCouponModal from "../../../../frontend/src/admin/Components/AddCouponModal";
import ViewCouponModal from "../../../../frontend/src/admin/Components/ViewCouponModa";
import EditCouponModal from "../../../../frontend/src/admin/Components/EditCouponModal";
import CouponStatusCards from "../../../../frontend/src/admin/Components/CouponStatusCard";

const { Title } = Typography;

const Coupons = () => {
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { data, isLoading } = useGetCouponsQuery();
  const [deleteCoupon] = useDeleteCouponMutation();

  const coupons = data?.coupon || [];

  const handleDelete = async () => {
    console.log("Selected Coupon:", selectedCoupon); // Debugging step

    if (!selectedCoupon || !selectedCoupon._id) {
      message.error("Invalid coupon selected");
      return;
    }

    try {
      const response = await deleteCoupon(selectedCoupon._id).unwrap();

      if (response?.message === "Category deleted successfully!") {
        message.success("Coupon deleted successfully");
      } else {
        message.error(response?.message || "Failed to delete coupon");
      }
    } catch (error) {
      console.error("Error deleting coupon:", error);
      message.error(error?.data?.message || "Failed to delete coupon");
    } finally {
      setDeleteModalVisible(false);
      setSelectedCoupon(null);
    }
  };

  // Handle pagination change
  const handleTableChange = (pagination) => {
    setCurrentPage(pagination.current);
    setPageSize(pagination.pageSize);
  };

  const columns = [
    {
      title: "S.No",
      key: "serialNumber",
      align: "center",
      width: 80,
      render: (text, record, index) => (currentPage - 1) * pageSize + index + 1,
    },
    {
      title: "Coupon Code",
      dataIndex: "coupon_code",
      key: "coupon_code",
      align: "center",
      render: (text, record) => {
        const isExpired = new Date(record.expiry) < new Date();
        return (
          <span style={{ color: isExpired ? 'red' : 'inherit' }}>
            {text}
          </span>
        );
      },
    },
    {
      title: "Discount Type",
      dataIndex: "coupon_type",
      key: "coupon_type",
      align: "center",
    },
    {
      title: "Discount",
      dataIndex: "percentage",
      key: "percentage",
      align: "center",
    },
    {
      title: "Expire Date",
      dataIndex: "expiry",
      key: "expiry",
      align: "center",
      render: (text) => {
        const date = new Date(text);
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const year = String(date.getFullYear()).slice(-2); // get last 2 digits
        return `${day}/${month}/${year}`;
      },
    },
    {
      title: "Max Usable",
      dataIndex: "max_times",
      key: "max_times",
      align: "center",
    },
    {
      title: "Minimum Order",
      dataIndex: "min_order",
      key: "min_order",
      align: "center",
    },
    {
      title: "Status",
      key: "status",
      align: "center",
      render: (_, record) => {
        const isExpired = new Date(record.expiry) < new Date();
        return (
          <span style={{ color: isExpired ? "red" : "green", fontWeight: 500 }}>
            {isExpired ? "Inactive" : "Active"}
          </span>
        );
      },
    },
    {
      title: "Actions",
      key: "actions",
      align: "center",
      render: (record) => (
        <Space>
          <Button
            icon={<EyeOutlined />}
            onClick={() => {
              setSelectedCoupon(record);
              setViewModalVisible(true);
            }}
          />
          <Button
            icon={<EditOutlined />}
            onClick={() => {
              setSelectedCoupon(record);
              setEditModalVisible(true);
            }}
          />
          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={() => {
              setSelectedCoupon(record);
              setDeleteModalVisible(true);
            }}
          />
        </Space>
      ),
    },
  ];

  return (
    <div style={{ maxWidth: "1600px", margin: "0 auto", padding: "20px" }}>
      <CouponStatusCards />
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col></Col>
        <Col>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setAddModalVisible(true)}
            style={{
              backgroundColor: "#006d75",
              borderColor: "#006d75",
            }}
          >
            Add Coupon
          </Button>
        </Col>
      </Row>
      {isLoading ? (
        <p>Loading coupons...</p>
      ) : coupons.length > 0 ? (
        <Table
          columns={columns}
          dataSource={coupons}
          rowKey="id"
          scroll={{ x: "max-content" }}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: coupons.length,
            showSizeChanger: true,
            showQuickJumper: true,
            pageSizeOptions: ["10", "20", "50", "100"],
            onChange: (page, size) => {
              setCurrentPage(page);
              setPageSize(size);
            },
          }}
          onChange={handleTableChange}
        />
      ) : (
        <Empty description="No coupons available" />
      )}

      {/* Modals */}
      <AddCouponModal
        visible={addModalVisible}
        onClose={() => setAddModalVisible(false)}
      />
      <EditCouponModal
        visible={editModalVisible}
        coupon={selectedCoupon}
        onClose={() => setEditModalVisible(false)}
      />
      <ViewCouponModal
        visible={viewModalVisible}
        coupon={selectedCoupon}
        onClose={() => setViewModalVisible(false)}
      />
      <Modal
        title="Confirm Deletion"
        visible={deleteModalVisible}
        onOk={handleDelete}
        onCancel={() => setDeleteModalVisible(false)}
        okText="Yes, Delete"
        okType="danger"
        cancelText="Cancel"
      >
        <p>Are you sure you want to delete this coupon?</p>
      </Modal>
    </div>
  );
};

export default Coupons;