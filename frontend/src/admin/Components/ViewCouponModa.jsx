import { Modal, Descriptions } from "antd";
import moment from "moment";

const ViewCouponModal = ({ visible, coupon, onClose }) => {
  return (
    <Modal title="View Coupon" open={visible} onCancel={onClose} footer={null}>
      <Descriptions bordered column={1}>
        <Descriptions.Item label="Coupon Code">
          {coupon?.coupon_code}
        </Descriptions.Item>
        <Descriptions.Item label="Discount Type">
          {coupon?.coupon_type}
        </Descriptions.Item>
        <Descriptions.Item label="Discount">
          {coupon?.percentage}%
        </Descriptions.Item>
        <Descriptions.Item label="Expiry Date">
          {coupon?.expiry ? moment(coupon.expiry).format("YYYY-MM-DD") : "N/A"}
        </Descriptions.Item>
        <Descriptions.Item label="Max Usable">
          {coupon?.max_times}
        </Descriptions.Item>
        <Descriptions.Item label="Minimum Order">
          {coupon?.min_order}
        </Descriptions.Item>
      </Descriptions>
    </Modal>
  );
};

export default ViewCouponModal;
