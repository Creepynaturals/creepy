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
import dayjs from 'dayjs'
import { useAddCouponMutation } from "../../../../frontend/src/Slices/AdminApi";

const { Option } = Select;

const AddCouponModal = ({ visible, onClose }) => {
  const [form] = Form.useForm();
  const [addCoupon, { isLoading }] = useAddCouponMutation();

  const handleSaveCoupon = async (values) => {
    try {
      const couponData = {
        coupon_code: values.couponCode,
        coupon_type: values.discountType,
        percentage: values.discount,
        expiry: values.expireDate.format("YYYY-MM-DD"),
        max_times: values.maxUsable,
        min_order: values.minOrder,
      };

      await addCoupon(couponData).unwrap();
      message.success("Coupon added successfully");
      form.resetFields();
      onClose();
    } catch (error) {
      message.error(error?.data?.message || "Failed to add coupon");
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  }

  return (
    <Modal
      title="Create Coupon"
      open={visible}
      onCancel={handleCancel}
      onOk={form.submit}
      confirmLoading={isLoading}
      okButtonProps={{
        style: {
          backgroundColor: "#006d75",
          borderColor: "#006d75",
        },
      }}
    >
      <Form form={form} layout="vertical" onFinish={handleSaveCoupon}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="couponCode"
              label="Coupon Code *"
              rules={[
                { required: true, message: "Coupon Code is required" },
                {
                  pattern: /^(?=.*[A-Za-z])(?=.*\d)(?=.*[\W_]).{6}$/,
                  message: "Coupon must be 6 characters long, include a letter, a number, and a special character.",
                },
              ]}
            >
              <Input maxLength={6} />
            </Form.Item>

            <Form.Item
              name="discountType"
              label="Discount Type *"
              rules={[{ required: true, message: "Select a discount type" }]}
            >
              <Select>
                <Option value="percent">Percent</Option>
                <Option value="fixed">Fixed</Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="expireDate"
              label="Expire Date *"
              rules={[{ required: true, message: "Select an expiry date" }]}
            >
              <DatePicker
                style={{ width: "100%" }}
                format="DD/MM/YYYY"
                disabledDate={(current) => current && current < dayjs().startOf('day')}
              />
            </Form.Item>
          </Col>

          <Col span={12}>
            <Form.Item
              name="discount"
              label="Discount Percentage *"
              rules={[
                { required: true, message: "Enter a discount percentage" },
                {
                  validator: (_, value) =>
                    value >= 0
                      ? Promise.resolve()
                      : Promise.reject(new Error('Discount cannot be negative'))
                }
              ]}
            >
              <Input type="number" min={0} addonAfter="%" />
            </Form.Item>

            <Form.Item
              name="maxUsable"
              label="Max Usable Times"
              rules={[
                {
                  validator: (_, value) =>
                    value >= 0
                      ? Promise.resolve()
                      : Promise.reject(new Error('Value cannot be negative'))
                }
              ]}
            >
              <Input type="number" min={0} />
            </Form.Item>

            <Form.Item
              name="minOrder"
              label="Minimum Order"
              rules={[
                {
                  validator: (_, value) =>
                    value >= 0
                      ? Promise.resolve()
                      : Promise.reject(new Error('Value cannot be negative'))
                }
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

export default AddCouponModal;
