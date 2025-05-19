import { useEffect, useState } from "react";
import {
  Form,
  Input,
  Button,
  Typography,
  message,
  Spin,
  Upload,
  Divider,
  Row,
  Col,
  Card,
} from "antd";
import { UploadOutlined, EditOutlined } from "@ant-design/icons";
import {
  useGetCompanyDetailsQuery,
  useUpdateCompanyDetailsMutation,
} from "../../../../frontend/src/Slices/AdminApi";

const { Title, Text } = Typography;

const CompanyDetails = () => {
  const { data: companyDetails, isLoading } = useGetCompanyDetailsQuery();
  const [updateCompanyDetails, { isLoading: isUpdating }] =
    useUpdateCompanyDetailsMutation();
  const [form] = Form.useForm();
  const [logoFile, setLogoFile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (companyDetails) {
      form.setFieldsValue({
        company_name: companyDetails.company_name,
        address: companyDetails.address,
        description: companyDetails.description,
        mobile_number: companyDetails.mobile_number,
        primary_email: companyDetails.primary_email,
        secondary_email: companyDetails.secondary_email,
      });
    }
  }, [companyDetails, form]);

  const beforeUpload = (file) => {
    setLogoFile(file);
    return false;
  };

  const onFinish = async (values) => {
    try {
      const formData = new FormData();

      formData.append("company_name", values.company_name);
      formData.append("address", values.address);
      formData.append("description", values.description);
      formData.append("mobile_number", values.mobile_number);
      formData.append("primary_email", values.primary_email);

      if (values.secondary_email) {
        formData.append("secondary_email", values.secondary_email);
      }

      if (logoFile) {
        formData.append("logo", logoFile);
      }

      await updateCompanyDetails(formData).unwrap();
      message.success("Company details updated successfully");
      setLogoFile(null);
      setIsEditing(false);
    } catch (error) {
      console.error("Update error:", error);
      message.error(error?.data?.message || "Failed to update company details");
    }
  };

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleCancelClick = () => {
    form.setFieldsValue({
      company_name: companyDetails.company_name,
      address: companyDetails.address,
      description: companyDetails.description,
      mobile_number: companyDetails.mobile_number,
      primary_email: companyDetails.primary_email,
      secondary_email: companyDetails.secondary_email,
    });
    setLogoFile(null);
    setIsEditing(false);
  };

  const renderDetailsView = () => {
    if (!companyDetails) return null;

    return (
      <Card>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={4}>{companyDetails.company_name}</Title>
          </Col>
          <Col>
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={handleEditClick}
              style={{ backgroundColor: "#006d75" }}
            >
              Edit
            </Button>
          </Col>
        </Row>

        <Divider />

        <Row gutter={[16, 16]}>
          <Col span={8}>
            {companyDetails.logo_url && (
              <img
                src={companyDetails.logo_url}
                alt="Company Logo"
                style={{ maxWidth: 150, maxHeight: 150 }}
              />
            )}
          </Col>
          <Col span={16}>
            <div>
              <Text strong>Address:</Text>
              <div style={{ whiteSpace: "pre-line", marginBottom: 16 }}>
                {companyDetails.address}
              </div>
            </div>

            <div>
              <Text strong>Description:</Text>
              <div style={{ whiteSpace: "pre-line", marginBottom: 16 }}>
                {companyDetails.description}
              </div>
            </div>

            <div style={{ marginBottom: 8 }}>
              <Text strong>Mobile Number:</Text> {companyDetails.mobile_number}
            </div>

            <div style={{ marginBottom: 8 }}>
              <Text strong>Primary Email:</Text> {companyDetails.primary_email}
            </div>

            {companyDetails.secondary_email && (
              <div>
                <Text strong>Secondary Email:</Text>{" "}
                {companyDetails.secondary_email}
              </div>
            )}
          </Col>
        </Row>
      </Card>
    );
  };

  const renderEditForm = () => {
    return (
      <Form form={form} onFinish={onFinish} layout="vertical">
        <Form.Item
          label="Company Name"
          name="company_name"
          rules={[{ required: true, message: "Please enter company name" }]}
        >
          <Input />
        </Form.Item>

        <Form.Item label="Company Logo">
          <Upload
            beforeUpload={beforeUpload}
            accept="image/*"
            maxCount={1}
            showUploadList={true}
          >
            <Button icon={<UploadOutlined />}>Select Logo</Button>
          </Upload>
          {companyDetails?.logo_url && !logoFile && (
            <div style={{ marginTop: 10 }}>
              <img
                src={companyDetails.logo_url}
                alt="Company Logo"
                style={{ maxWidth: 150, maxHeight: 150 }}
              />
            </div>
          )}
        </Form.Item>

        <Form.Item
          label="Address"
          name="address"
          rules={[{ required: true, message: "Please enter address" }]}
        >
          <Input.TextArea rows={3} />
        </Form.Item>

        <Form.Item
          label="Description"
          name="description"
          rules={[{ required: true, message: "Please enter description" }]}
        >
          <Input.TextArea rows={5} />
        </Form.Item>

        <Form.Item
          label="Mobile Number"
          name="mobile_number"
          rules={[{ required: true, message: "Please enter mobile number" }]}
        >
          <Input />
        </Form.Item>

        <Form.Item
          label="Primary Email"
          name="primary_email"
          rules={[
            { required: true, message: "Please enter primary email" },
            { type: "email", message: "Please enter a valid email" },
          ]}
        >
          <Input />
        </Form.Item>

        <Form.Item
          label="Secondary Email"
          name="secondary_email"
          rules={[{ type: "email", message: "Please enter a valid email" }]}
        >
          <Input />
        </Form.Item>

        <Row gutter={16}>
          <Col>
            <Button
              type="primary"
              htmlType="submit"
              loading={isUpdating}
              style={{ backgroundColor: "#006d75" }}
            >
              Save Changes
            </Button>
          </Col>
          <Col>
            <Button onClick={handleCancelClick}>Cancel</Button>
          </Col>
        </Row>
      </Form>
    );
  };

  return (
    <>
      <Title level={3}>Company Details</Title>
      {isLoading ? (
        <Spin />
      ) : isEditing ? (
        renderEditForm()
      ) : (
        renderDetailsView()
      )}
    </>
  );
};

export default CompanyDetails;
