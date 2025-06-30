import { useEffect, useState } from "react";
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
  const [discountType, setDiscountType] = useState('percent');
  const today = dayjs().startOf('day');
  const disabledDate = (current) => {
    return current && current < today;
  };

  useEffect(() => {
    if (coupon && visible) {
      form.resetFields();

      setDiscountType(coupon.coupon_type || 'percent');

      const formValues = {
        couponCode: coupon.coupon_code || "",
        discountType: coupon.coupon_type || 'percent',
        discount: coupon.percentage || 0,
        expireDate: coupon.expiry ? dayjs(coupon.expiry) : null,
        maxUsable: coupon.max_times || 0,
        minOrder: coupon.min_order || 0,
      };

      setTimeout(() => {
        form.setFieldsValue(formValues);
      }, 0);
    }
  }, [coupon, form, visible]);

  const handleUpdateCoupon = async (values) => {
    try {
      if (!coupon?._id) {
        message.error("Coupon ID is missing!");
        return;
      }

      if (values.expireDate && values.expireDate.isBefore(today)) {
        message.error("Expire date cannot be in the past!");
        return;
      }

      const updatedData = {
        id: coupon._id,
        coupon_code: values.couponCode,
        coupon_type: values.discountType,
        percentage: values.discount,
        expiry: values.expireDate ? values.expireDate.format("YYYY-MM-DD") : null,
        max_times: values.maxUsable || 0,
        min_order: values.minOrder || 0,
      };

      await editCoupon(updatedData).unwrap();
      message.success("Coupon updated successfully");
      form.resetFields();
      onClose();
    } catch (error) {
      message.error(error?.data?.message || "Failed to update coupon");
    }
  };

  const handleDiscountTypeChange = (value) => {
    setDiscountType(value);
    form.setFieldsValue({ discount: 0 });
  };

  const handleModalClose = () => {
    form.resetFields();
    setDiscountType('percent');
    onClose();
  };

  return (
    <Modal
      title="Edit Coupon"
      open={visible}
      onCancel={handleModalClose}
      onOk={form.submit}
      okButtonProps={{
        style: {
          backgroundColor: "#006d75",
          borderColor: "#006d75",
        },
      }}
      confirmLoading={isLoading}
      destroyOnClose={true}
      maskClosable={false}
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
              <Select onChange={handleDiscountTypeChange}>
                <Option value="percent">Percent</Option>
                <Option value="fixed">Fixed</Option>
              </Select>
            </Form.Item>
            <Form.Item
              name="expireDate"
              label="Expire Date *"
              rules={[
                { required: true, message: "Please select expire date!" },
                {
                  validator: (_, value) => {
                    if (value && value.isBefore(today)) {
                      return Promise.reject(new Error('Expire date cannot be in the past!'));
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <DatePicker
                style={{ width: "100%" }}
                disabledDate={disabledDate}
                placeholder="Select expire date"
                format="YYYY-MM-DD"
                showToday={true}
              />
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
                    const type = getFieldValue('discountType');
                    if (type === 'percent' && value > 100) {
                      return Promise.reject(new Error('Percentage cannot exceed 100%'));
                    }
                    if (type === 'fixed' && value < 0) {
                      return Promise.reject(new Error('Fixed amount cannot be negative'));
                    }
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <Input
                type="number"
                addonAfter={discountType === 'percent' ? '%' : '$'}
                min={0}
                max={discountType === 'percent' ? 100 : undefined}
                placeholder={`Enter ${discountType === 'percent' ? 'percentage' : 'amount'}`}
              />
            </Form.Item>
            <Form.Item
              name="maxUsable"
              label="Max Usable Times"
              rules={[
                {
                  type: "number",
                  min: 1,
                  message: "Must be at least 1!",
                  transform: value => value ? Number(value) : 1,
                },
              ]}
            >
              <Input
                type="number"
                min={1}
                placeholder="Enter maximum usage times"
              />
            </Form.Item>
            <Form.Item
              name="minOrder"
              label="Minimum Order Amount"
              rules={[
                {
                  type: "number",
                  min: 0,
                  message: "Must be a positive number!",
                  transform: value => value ? Number(value) : 0,
                },
              ]}
            >
              <Input
                type="number"
                min={0}
                placeholder="Enter minimum order amount"
                addonBefore="$"
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default EditCouponModal;