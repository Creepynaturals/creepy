import { useEffect } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  message,
  Row,
  Col,
} from "antd";
import { useEditCouponMutation } from "../../../../frontend/src/Slices/AdminApi";
import dayjs from 'dayjs';


const { Option } = Select;

const EditCouponModal = ({ visible, coupon, onClose }) => {
  const [form] = Form.useForm();
  const [editCoupon, { isLoading }] = useEditCouponMutation();

  const formattedInitialValues = {
    ...initialValues,
    expireDate: initialValues.expireDate ? moment(initialValues.expireDate) : null
  };

  useEffect(() => {
    if (coupon) {
      form.setFieldsValue({
        couponCode: coupon.coupon_code || "",
        discountType: coupon.coupon_type,
        discount: coupon.percentage,
        expireDate: coupon.expiry ? moment(coupon.expiry) : null,
        maxUsable: coupon.max_times,
        minOrder: coupon.min_order,
      });
    }
  }, [coupon, form]);

  const handleUpdateCoupon = async (values) => {
    try {
      if (!coupon?._id) {
        message.error("Coupon ID is missing!");
        return;
      }

      const updatedData = {
        id: coupon._id,
        coupon_code: values.couponCode,
        coupon_type: values.discountType,
        percentage: values.discount,
        expiry: values.expireDate.format("YYYY-MM-DD"),
        max_times: values.maxUsable,
        min_order: values.minOrder,
      };

      await editCoupon(updatedData).unwrap();
      message.success("Coupon updated successfully");
      onClose();
    } catch (error) {
      message.error(error?.data?.message || "Failed to update coupon");
    }
  };

  return (
    <Modal
      title="Edit Coupon"
      open={visible}
      onCancel={onClose}
      onOk={form.submit}
      okButtonProps={{
        style: {
          backgroundColor: "#006d75",
          borderColor: "#006d75",
        },
      }}
      confirmLoading={isLoading}
    >
      <Form form={form} layout="vertical" onFinish={handleUpdateCoupon}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="couponCode"
              label="Coupon Code *"
              rules={[
                { required: true, message: "Please input coupon code!" },
              ]}
            >
              <Input
                readOnly
                style={{ backgroundColor: "#f5f5f5", cursor: "not-allowed" }}
              />
            </Form.Item>
            <Form.Item
              name="discountType"
              label="Discount Type *"
              rules={[
                { required: true, message: "Please select discount type!" },
              ]}
            >
              <Select>
                <Option value="percent">Percent</Option>
                <Option value="fixed">Fixed</Option>
              </Select>
            </Form.Item>
            <Form.Item
              name="expireDate"
              label="Expire Date *"
              rules={[
                { required: true, message: "Please select expire date!" },
              ]}
            >
              <DatePicker style={{ width: "100%" }} />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              name="discount"
              label="Discount *"
              rules={[
                { required: true, message: "Please input discount value!" },
                {
                  type: "number",
                  min: 0,
                  message: "Discount must be a positive number!",
                  transform: value => Number(value),
                },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (getFieldValue('discountType') === 'percent' && value > 100) {
                      return Promise.reject(new Error('Percentage cannot exceed 100%'));
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <Input 
                type="number" 
                addonAfter={form.getFieldValue('discountType') === 'percent' ? '%' : '$'} 
                min={0}
              />
            </Form.Item>
            <Form.Item
              name="maxUsable"
              label="Max Usable Times"
              rules={[
                {
                  type: "number",
                  min: 0,
                  message: "Must be a positive number!",
                  transform: value => value ? Number(value) : 0,
                },
              ]}
            >
              <Input type="number" min={0} />
            </Form.Item>
            <Form.Item
              name="minOrder"
              label="Minimum Order"
              rules={[
                {
                  type: "number",
                  min: 0,
                  message: "Must be a positive number!",
                  transform: value => value ? Number(value) : 0,
                },
              ]}
            >
              <Input type="number" min={0} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default EditCouponModal;