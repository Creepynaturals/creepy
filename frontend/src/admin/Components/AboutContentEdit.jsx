import React, { useState, useEffect } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Typography,
  Upload,
  message,
  Space,
  Divider,
  Spin,
  Collapse,
  Descriptions,
} from "antd";
import {
  UploadOutlined,
  PlusOutlined,
  DeleteOutlined,
  FilePdfOutlined,
  SaveOutlined,
  EditOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import {
  useGetAboutContentAdminQuery,
  useUpdateAboutContentMutation,
} from "../../../../frontend/src/Slices/AdminApi";

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Panel } = Collapse;

const AboutContentEdit = () => {
  const [form] = Form.useForm();
  const [checkpoints, setCheckpoints] = useState([]);
  const [credentialsCheckpoints, setCredentialsCheckpoints] = useState([]);

  const [founderImage, setFounderImage] = useState(null);
  const [credentialsImage, setCredentialsImage] = useState(null);
  const [policyPdf, setPolicyPdf] = useState(null);
  const [founderProfilePdf, setFounderProfilePdf] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const {
    data: aboutData,
    isLoading,
    refetch,
  } = useGetAboutContentAdminQuery();
  const [updateAboutContent] = useUpdateAboutContentMutation();

  useEffect(() => {
    if (aboutData?.data) {
      const about = aboutData.data;

      form.setFieldsValue({
        title: about.title,
        subtitle: about.subtitle,
        founderName: about.founderName,
        mainDescription: about.mainDescription,
        credentialsTitle: about.credentialsTitle,
        credentialsSubtitle: about.credentialsSubtitle,
        credentialsDescription: about.credentialsDescription,
      });

      if (about.checkpoints && about.checkpoints.length > 0) {
        setCheckpoints(about.checkpoints);
      }

      if (
        about.credentialsCheckpoints &&
        about.credentialsCheckpoints.length > 0
      ) {
        setCredentialsCheckpoints(about.credentialsCheckpoints);
      }
    }
  }, [aboutData, form]);

  const addCheckpoint = () => {
    setCheckpoints([...checkpoints, { text: "" }]);
  };

  const removeCheckpoint = (index) => {
    const newCheckpoints = [...checkpoints];
    newCheckpoints.splice(index, 1);
    setCheckpoints(newCheckpoints);
  };

  const updateCheckpoint = (index, value) => {
    const newCheckpoints = [...checkpoints];
    newCheckpoints[index].text = value;
    setCheckpoints(newCheckpoints);
  };

  const addCredentialsCheckpoint = () => {
    setCredentialsCheckpoints([...credentialsCheckpoints, { text: "" }]);
  };

  const removeCredentialsCheckpoint = (index) => {
    const newCheckpoints = [...credentialsCheckpoints];
    newCheckpoints.splice(index, 1);
    setCredentialsCheckpoints(newCheckpoints);
  };

  const updateCredentialsCheckpoint = (index, value) => {
    const newCheckpoints = [...credentialsCheckpoints];
    newCheckpoints[index].text = value;
    setCredentialsCheckpoints(newCheckpoints);
  };

  const founderImageProps = {
    beforeUpload: (file) => {
      const isImage = file.type.startsWith("image/");
      if (!isImage) {
        message.error("You can only upload image files!");
        return Upload.LIST_IGNORE;
      }
      setFounderImage(file);
      return false;
    },
    onRemove: () => {
      setFounderImage(null);
    },
    fileList: founderImage ? [founderImage] : [],
  };

  const credentialsImageProps = {
    beforeUpload: (file) => {
      const isImage = file.type.startsWith("image/");
      if (!isImage) {
        message.error("You can only upload image files!");
        return Upload.LIST_IGNORE;
      }
      setCredentialsImage(file);
      return false;
    },
    onRemove: () => {
      setCredentialsImage(null);
    },
    fileList: credentialsImage ? [credentialsImage] : [],
  };

  const policyPdfProps = {
    beforeUpload: (file) => {
      const isPdf = file.type === "application/pdf";
      if (!isPdf) {
        message.error("You can only upload PDF files!");
        return Upload.LIST_IGNORE;
      }
      setPolicyPdf(file);
      return false;
    },
    onRemove: () => {
      setPolicyPdf(null);
    },
    fileList: policyPdf ? [policyPdf] : [],
  };

  const founderProfilePdfProps = {
    beforeUpload: (file) => {
      const isPdf = file.type === "application/pdf";
      if (!isPdf) {
        message.error("You can only upload PDF files!");
        return Upload.LIST_IGNORE;
      }
      setFounderProfilePdf(file);
      return false;
    },
    onRemove: () => {
      setFounderProfilePdf(null);
    },
    fileList: founderProfilePdf ? [founderProfilePdf] : [],
  };

  const handleSubmit = async (values) => {
    try {
      setSubmitting(true);

      const formData = new FormData();

      formData.append("title", values.title);
      formData.append("subtitle", values.subtitle);
      formData.append("founderName", values.founderName);
      formData.append("mainDescription", values.mainDescription);
      formData.append("credentialsTitle", values.credentialsTitle);
      formData.append("credentialsSubtitle", values.credentialsSubtitle);
      formData.append("credentialsDescription", values.credentialsDescription);

      formData.append("checkpoints", JSON.stringify(checkpoints));
      formData.append(
        "credentialsCheckpoints",
        JSON.stringify(credentialsCheckpoints)
      );

      if (founderImage) {
        formData.append("profileImage", founderImage);
      }

      if (credentialsImage) {
        formData.append("credentialsImage", credentialsImage);
      }

      if (policyPdf) {
        formData.append("policyPdf", policyPdf);
      }

      if (founderProfilePdf) {
        formData.append("founderProfilePdf", founderProfilePdf);
      }

      await updateAboutContent(formData).unwrap();

      message.success("About page content updated successfully!");

      // Refetch the data after successful update
      await refetch();

      setFounderImage(null);
      setCredentialsImage(null);
      setPolicyPdf(null);
      setFounderProfilePdf(null);
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating about content:", error);
      message.error("Failed to update about page content. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (aboutData?.data) {
      const about = aboutData.data;
      form.setFieldsValue({
        title: about.title,
        subtitle: about.subtitle,
        founderName: about.founderName,
        mainDescription: about.mainDescription,
        credentialsTitle: about.credentialsTitle,
        credentialsSubtitle: about.credentialsSubtitle,
        credentialsDescription: about.credentialsDescription,
      });

      if (about.checkpoints && about.checkpoints.length > 0) {
        setCheckpoints(about.checkpoints);
      } else {
        setCheckpoints([]);
      }

      if (
        about.credentialsCheckpoints &&
        about.credentialsCheckpoints.length > 0
      ) {
        setCredentialsCheckpoints(about.credentialsCheckpoints);
      } else {
        setCredentialsCheckpoints([]);
      }

      setFounderImage(null);
      setCredentialsImage(null);
      setPolicyPdf(null);
      setFounderProfilePdf(null);
    }

    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "60vh",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  const renderDisplayMode = () => {
    const about = aboutData?.data;
    if (!about) return null;

    return (
      <>
        <div
          style={{
            marginBottom: 16,
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => setIsEditing(true)}
            style={{ backgroundColor: "#006d75", borderColor: "#006d75" }}
          >
            Edit
          </Button>
        </div>

        <Collapse defaultActiveKey={["1", "2", "3"]} bordered={false}>
          <Panel header={<Title level={5}>Founder Section</Title>} key="1">
            <Descriptions bordered column={1}>
              <Descriptions.Item label="Founder Name">
                {about.founderName}
              </Descriptions.Item>
              <Descriptions.Item label="Main Description">
                {about.mainDescription}
              </Descriptions.Item>
              <Descriptions.Item label="Founder Image">
                {about.founderImage && (
                  <a
                    href={about.founderImage}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Image
                  </a>
                )}
              </Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">Founder Section Checkpoints</Divider>
            {about.checkpoints && about.checkpoints.length > 0 ? (
              <ul>
                {about.checkpoints.map((point, index) => (
                  <li key={index}>{point.text}</li>
                ))}
              </ul>
            ) : (
              <Text type="secondary">No checkpoints added</Text>
            )}
          </Panel>

          <Panel header={<Title level={5}>Credentials Section</Title>} key="2">
            <Descriptions bordered column={1}>
              <Descriptions.Item label="Credentials Title">
                {about.credentialsTitle}
              </Descriptions.Item>
              <Descriptions.Item label="Credentials Subtitle">
                {about.credentialsSubtitle}
              </Descriptions.Item>
              <Descriptions.Item label="Credentials Description">
                {about.credentialsDescription}
              </Descriptions.Item>
              <Descriptions.Item label="Credentials Image">
                {about.credentialsImage && (
                  <a
                    href={about.credentialsImage}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Image
                  </a>
                )}
              </Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">
              Credentials Section Checkpoints
            </Divider>
            {about.credentialsCheckpoints &&
            about.credentialsCheckpoints.length > 0 ? (
              <ul>
                {about.credentialsCheckpoints.map((point, index) => (
                  <li key={index}>{point.text}</li>
                ))}
              </ul>
            ) : (
              <Text type="secondary">No credentials checkpoints added</Text>
            )}
          </Panel>

          <Panel header={<Title level={5}>PDF Documents</Title>} key="3">
            <Descriptions bordered column={1}>
              <Descriptions.Item label="Policy PDF">
                {about.policyPdfUrl && (
                  <a
                    href={about.policyPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Policy PDF
                  </a>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Founder Profile PDF">
                {about.founderProfilePdfUrl && (
                  <a
                    href={about.founderProfilePdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Founder Profile PDF
                  </a>
                )}
              </Descriptions.Item>
            </Descriptions>
          </Panel>
        </Collapse>
      </>
    );
  };

  const renderEditMode = () => {
    return (
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          title: "",
          subtitle: "",
          founderName: "",
          mainDescription: "",
          credentialsTitle: "",
          credentialsSubtitle: "",
          credentialsDescription: "",
        }}
      >
        <Form.Item name="title" hidden={true} />
        <Form.Item name="subtitle" hidden={true} />

        <Collapse defaultActiveKey={["1", "2", "3"]} bordered={false}>
          <Panel header={<Title level={5}>Founder Section</Title>} key="1">
            <Form.Item
              name="founderName"
              label="Founder Name"
              rules={[
                { required: true, message: "Please enter the founder name" },
              ]}
            >
              <Input placeholder="Enter founder name" />
            </Form.Item>

            <Form.Item
              name="mainDescription"
              label="Main Description"
              rules={[
                {
                  required: true,
                  message: "Please enter the main description",
                },
              ]}
            >
              <TextArea rows={4} placeholder="Enter main description" />
            </Form.Item>

            <Form.Item label="Founder Image">
              <Upload {...founderImageProps} listType="picture">
                <Button icon={<UploadOutlined />}>Upload Founder Image</Button>
              </Upload>
              {aboutData?.data?.founderImage && !founderImage && (
                <div style={{ marginTop: "10px" }}>
                  <Text type="secondary">Current image: </Text>
                  <a
                    href={aboutData.data.founderImage}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View current image
                  </a>
                </div>
              )}
            </Form.Item>

            <Divider orientation="left">Founder Section Checkpoints</Divider>

            {checkpoints.map((checkpoint, index) => (
              <Space
                key={index}
                style={{ display: "flex", marginBottom: 8 }}
                align="baseline"
              >
                <Input
                  placeholder="Checkpoint text"
                  value={checkpoint.text}
                  onChange={(e) => updateCheckpoint(index, e.target.value)}
                  style={{ width: "100%" }}
                />
                <Button
                  type="danger"
                  icon={<DeleteOutlined />}
                  onClick={() => removeCheckpoint(index)}
                />
              </Space>
            ))}

            <Form.Item>
              <Button
                type="dashed"
                onClick={addCheckpoint}
                style={{ width: "100%" }}
                icon={<PlusOutlined />}
              >
                Add Checkpoint
              </Button>
            </Form.Item>
          </Panel>

          <Panel header={<Title level={5}>Credentials Section</Title>} key="2">
            <Form.Item
              name="credentialsTitle"
              label="Credentials Title"
              rules={[
                {
                  required: true,
                  message: "Please enter the credentials title",
                },
              ]}
            >
              <Input placeholder="Enter credentials title" />
            </Form.Item>

            <Form.Item
              name="credentialsSubtitle"
              label="Credentials Subtitle"
              rules={[
                {
                  required: true,
                  message: "Please enter the credentials subtitle",
                },
              ]}
            >
              <Input placeholder="Enter credentials subtitle" />
            </Form.Item>

            <Form.Item
              name="credentialsDescription"
              label="Credentials Description"
              rules={[
                {
                  required: true,
                  message: "Please enter the credentials description",
                },
              ]}
            >
              <TextArea rows={4} placeholder="Enter credentials description" />
            </Form.Item>

            <Form.Item label="Credentials Image">
              <Upload {...credentialsImageProps} listType="picture">
                <Button icon={<UploadOutlined />}>
                  Upload Credentials Image
                </Button>
              </Upload>
              {aboutData?.data?.credentialsImage && !credentialsImage && (
                <div style={{ marginTop: "10px" }}>
                  <Text type="secondary">Current image: </Text>
                  <a
                    href={aboutData.data.credentialsImage}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View current image
                  </a>
                </div>
              )}
            </Form.Item>

            <Divider orientation="left">
              Credentials Section Checkpoints
            </Divider>

            {credentialsCheckpoints.map((checkpoint, index) => (
              <Space
                key={index}
                style={{ display: "flex", marginBottom: 8 }}
                align="baseline"
              >
                <Input
                  placeholder="Checkpoint text"
                  value={checkpoint.text}
                  onChange={(e) =>
                    updateCredentialsCheckpoint(index, e.target.value)
                  }
                  style={{ width: "100%" }}
                />
                <Button
                  type="danger"
                  icon={<DeleteOutlined />}
                  onClick={() => removeCredentialsCheckpoint(index)}
                />
              </Space>
            ))}

            <Form.Item>
              <Button
                type="dashed"
                onClick={addCredentialsCheckpoint}
                style={{ width: "100%" }}
                icon={<PlusOutlined />}
              >
                Add Credential Checkpoint
              </Button>
            </Form.Item>
          </Panel>

          <Panel header={<Title level={5}>PDF Documents</Title>} key="3">
            <Form.Item label="Policy PDF">
              <Upload {...policyPdfProps}>
                <Button icon={<FilePdfOutlined />}>Upload Policy PDF</Button>
              </Upload>
              {aboutData?.data?.policyPdfUrl && !policyPdf && (
                <div style={{ marginTop: "10px" }}>
                  <Text type="secondary">Current policy PDF: </Text>
                  <a
                    href={aboutData.data.policyPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View current policy PDF
                  </a>
                </div>
              )}
            </Form.Item>

            <Form.Item label="Founder Profile PDF">
              <Upload {...founderProfilePdfProps}>
                <Button icon={<FilePdfOutlined />}>
                  Upload Founder Profile PDF
                </Button>
              </Upload>
              {aboutData?.data?.founderProfilePdfUrl && !founderProfilePdf && (
                <div style={{ marginTop: "10px" }}>
                  <Text type="secondary">Current founder profile PDF: </Text>
                  <a
                    href={aboutData.data.founderProfilePdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View current founder profile PDF
                  </a>
                </div>
              )}
            </Form.Item>
          </Panel>
        </Collapse>

        <Divider />

        <Form.Item>
          <Space>
            <Button
              type="primary"
              htmlType="submit"
              icon={<SaveOutlined />}
              loading={submitting}
              style={{ backgroundColor: "#006d75", borderColor: "#006d75" }}
            >
              Save
            </Button>
            <Button icon={<CloseOutlined />} onClick={handleCancel}>
              Cancel
            </Button>
          </Space>
        </Form.Item>
      </Form>
    );
  };

  return (
    <Card title={<Title level={4}>About Page Content</Title>} bordered={false}>
      {isEditing ? renderEditMode() : renderDisplayMode()}
    </Card>
  );
};

export default AboutContentEdit;
