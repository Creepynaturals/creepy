import React, { useState, useEffect } from "react";
import {
  Form,
  Input,
  Button,
  Card,
  Typography,
  Space,
  Divider,
  Upload,
  message,
  Spin,
  List,
  Row,
  Col,
  Image,
  Descriptions,
} from "antd";
import {
  PlusOutlined,
  MinusCircleOutlined,
  UploadOutlined,
  SaveOutlined,
  EditOutlined,
} from "@ant-design/icons";
import {
  useGetHeroSectionQuery,
  useUpdateHeroSectionMutation,
} from "../../../../frontend/src/Slices/AdminApi";

const { Title, Text } = Typography;
const { TextArea } = Input;

const AdminHeroSection = () => {
  const [form] = Form.useForm();
  const [imagePreview, setImagePreview] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [isEditMode, setIsEditMode] = useState(false);

  const { data, isLoading, refetch } = useGetHeroSectionQuery();
  const [updateHeroSection, { isLoading: isUpdating }] =
    useUpdateHeroSectionMutation();

  useEffect(() => {
    if (data?.data) {
      const heroData = data.data;
      form.setFieldsValue({
        title: heroData.title,
        highlightedWord: heroData.highlightedWord,
        points: heroData.points,
        introVideoUrl: heroData.introVideoUrl,
      });

      setImagePreview(heroData.heroImage);
    }
  }, [data, form]);

  const handleSubmit = async (values) => {
    try {
      const formData = new FormData();

      if (values.title) {
        formData.append("title", values.title);
      }

      if (values.highlightedWord) {
        formData.append("highlightedWord", values.highlightedWord);
      }

      if (values.introVideoUrl) {
        formData.append("introVideoUrl", values.introVideoUrl);
      }

      if (values.points && Array.isArray(values.points)) {
        const filteredPoints = values.points.filter(
          (point) => point && point.trim() !== ""
        );

        filteredPoints.forEach((point, index) => {
          formData.append(`points[${index}]`, point);
        });

        formData.append("pointsJson", JSON.stringify(filteredPoints));

        console.log("Sending points:", filteredPoints);
      } else {
        console.log("No valid points found, not updating points");
      }

      if (fileList.length > 0 && fileList[0].originFileObj) {
        formData.append("image", fileList[0].originFileObj);
      }

      const response = await updateHeroSection(formData).unwrap();
      console.log("Update response:", response);
      message.success("Hero section updated successfully");
      setIsEditMode(false);
      refetch(); // Refresh data
    } catch (error) {
      console.error("Failed to update hero section:", error);
      message.error(
        "Failed to update hero section: " + (error.message || "Unknown error")
      );
    }
  };

  const handleImageChange = ({ fileList: newFileList }) => {
    setFileList(newFileList);

    if (newFileList.length > 0) {
      const file = newFileList[0];
      if (file.originFileObj) {
        const reader = new FileReader();
        reader.onload = () => {
          setImagePreview(reader.result);
        };
        reader.readAsDataURL(file.originFileObj);
      } else if (file.url) {
        setImagePreview(file.url);
      }
    } else {
      setImagePreview(data?.data?.heroImage || null);
    }
  };

  const uploadProps = {
    beforeUpload: (file) => {
      const isImage = file.type.startsWith("image/");
      if (!isImage) {
        message.error("You can only upload image files!");
      }
      const isLt2M = file.size / 1024 / 1024 < 2;
      if (!isLt2M) {
        message.error("Image must be smaller than 2MB!");
      }
      return isImage && isLt2M ? false : Upload.LIST_IGNORE;
    },
    fileList,
    onChange: handleImageChange,
    maxCount: 1,
  };

  const handleEditClick = () => {
    setIsEditMode(true);
  };

  const handleCancelClick = () => {
    // Reset form to original values
    if (data?.data) {
      const heroData = data.data;
      form.setFieldsValue({
        title: heroData.title,
        highlightedWord: heroData.highlightedWord,
        points: heroData.points,
        introVideoUrl: heroData.introVideoUrl,
      });
      setImagePreview(heroData.heroImage);
      setFileList([]);
    }
    setIsEditMode(false);
  };

  if (isLoading) {
    return (
      <div
        style={{ display: "flex", justifyContent: "center", padding: "50px" }}
      >
        <Spin size="large" />
      </div>
    );
  }

  const heroData = data?.data || {};

  return (
    <Card
      title={<Title level={3}>Manage Home Section</Title>}
      style={{ margin: "20px" }}
      extra={
        !isEditMode && (
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={handleEditClick}
            style={{ backgroundColor: "#006d75", borderColor: "#006d75" }}
          >
            Edit
          </Button>
        )
      }
    >
      {isEditMode ? (
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            title: "",
            highlightedWord: "",
            points: [""],
            introVideoUrl: "",
          }}
        >
          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item
                label="Title"
                name="title"
                rules={[{ required: true, message: "Please enter the title" }]}
              >
                <Input placeholder="Enter title" />
              </Form.Item>

              <Form.Item
                label="Highlighted Word (from the title)"
                name="highlightedWord"
                rules={[
                  {
                    required: true,
                    message: "Please enter the highlighted word",
                  },
                ]}
              >
                <Input placeholder="Word to highlight (must be in the title)" />
              </Form.Item>

              <Form.Item
                label="YouTube Video URL"
                name="introVideoUrl"
                rules={[
                  { required: true, message: "Please enter the video URL" },
                ]}
              >
                <Input placeholder="https://www.youtube.com/watch?v=..." />
              </Form.Item>

              <Form.Item label="Hero Image">
                <Upload {...uploadProps} listType="picture-card">
                  <div>
                    <PlusOutlined />
                    <div style={{ marginTop: 8 }}>Upload</div>
                  </div>
                </Upload>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Space style={{ marginBottom: "20px" }} align="start">
                <div>
                  <Title level={5}>Current Hero Image:</Title>
                  {imagePreview ? (
                    <Image
                      src={imagePreview}
                      alt="Hero Preview"
                      style={{ maxWidth: "100%", maxHeight: "200px" }}
                    />
                  ) : (
                    <Text type="secondary">No image set</Text>
                  )}
                </div>
              </Space>
            </Col>
          </Row>

          <Divider orientation="left">Feature Points</Divider>

          <Form.List name="points">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Space
                    key={key}
                    style={{ display: "flex", marginBottom: 8 }}
                    align="baseline"
                  >
                    <Form.Item
                      {...restField}
                      name={name}
                      rules={[
                        {
                          required: true,
                          message: "Please enter point content",
                        },
                      ]}
                      style={{ width: "100%", minWidth: "300px" }}
                    >
                      <Input placeholder="Enter feature point" />
                    </Form.Item>
                    {fields.length > 1 && (
                      <MinusCircleOutlined onClick={() => remove(name)} />
                    )}
                  </Space>
                ))}
                <Form.Item>
                  <Button
                    type="dashed"
                    onClick={() => add()}
                    block
                    icon={<PlusOutlined />}
                  >
                    Add Feature Point
                  </Button>
                </Form.Item>
              </>
            )}
          </Form.List>

          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                loading={isUpdating}
                icon={<SaveOutlined />}
                style={{ backgroundColor: "#006d75", borderColor: "#006d75" }}
              >
                Save Changes
              </Button>
              <Button onClick={handleCancelClick}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      ) : (
        <div className="hero-section-details">
          <Descriptions bordered column={{ xs: 1, sm: 2, md: 2 }}>
            <Descriptions.Item label="Title">
              {heroData.title || "N/A"}
            </Descriptions.Item>
            <Descriptions.Item label="Highlighted Word">
              {heroData.highlightedWord || "N/A"}
            </Descriptions.Item>
            <Descriptions.Item label="Video URL" span={2}>
              {heroData.introVideoUrl || "N/A"}
            </Descriptions.Item>
          </Descriptions>

          <Divider orientation="left">Feature Points</Divider>
          {heroData.points && heroData.points.length > 0 ? (
            <List
              bordered
              dataSource={heroData.points}
              renderItem={(item, index) => (
                <List.Item>
                  <Typography.Text mark>[{index + 1}]</Typography.Text> {item}
                </List.Item>
              )}
            />
          ) : (
            <Text type="secondary">No feature points available</Text>
          )}

          <Divider orientation="left">Hero Image</Divider>
          <div style={{ textAlign: "center" }}>
            {heroData.heroImage ? (
              <Image
                src={heroData.heroImage}
                alt="Hero Image"
                style={{ maxWidth: "100%", maxHeight: "300px" }}
              />
            ) : (
              <Text type="secondary">No image available</Text>
            )}
          </div>
        </div>
      )}
    </Card>
  );
};

export default AdminHeroSection;
