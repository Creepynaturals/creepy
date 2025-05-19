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
  Grid,
} from "antd";
import {
  PlusOutlined,
  MinusCircleOutlined,
  UploadOutlined,
  SaveOutlined,
  EditOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import {
  useGetHeroSectionQuery,
  useUpdateHeroSectionMutation,
} from "../../../../frontend/src/Slices/AdminApi";

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { useBreakpoint } = Grid;

const AdminHeroSection = () => {
  const [form] = Form.useForm();
  const [imagePreview, setImagePreview] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const screens = useBreakpoint();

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
      }

      if (fileList.length > 0 && fileList[0].originFileObj) {
        formData.append("image", fileList[0].originFileObj);
      }

      const response = await updateHeroSection(formData).unwrap();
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
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "50px",
          minHeight: "300px",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  const heroData = data?.data || {};

  // Responsive settings for Descriptions component
  const getDescriptionColumns = () => {
    if (screens.xs) return 1;
    return 2;
  };

  // Responsive card padding
  const getCardPadding = () => {
    if (screens.xs) return { padding: "12px" };
    if (screens.sm) return { padding: "16px" };
    return { padding: "24px" };
  };

  return (
    <Card
      title={
        <Title
          level={screens.xs ? 4 : 3}
          style={{ margin: 0, wordBreak: "break-word" }}
        >
          Manage Home Section
        </Title>
      }
      style={{
        margin: screens.xs ? "10px" : "20px",
        overflow: "hidden"
      }}
      bodyStyle={getCardPadding()}
      extra={
        !isEditMode && (
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={handleEditClick}
            style={{ backgroundColor: "#006d75", borderColor: "#006d75" }}
            size={screens.xs ? "middle" : "default"}
          >
            {screens.xs ? "" : "Edit"}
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
          <Row gutter={[16, 16]}>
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
              <div>
                <Title level={5}>Current Hero Image:</Title>
                <div style={{ textAlign: screens.xs ? "center" : "left" }}>
                  {imagePreview ? (
                    <Image
                      src={imagePreview}
                      alt="Hero Preview"
                      style={{
                        maxWidth: "100%",
                        maxHeight: "200px",
                        objectFit: "contain"
                      }}
                    />
                  ) : (
                    <Text type="secondary">No image set</Text>
                  )}
                </div>
              </div>
            </Col>
          </Row>

          <Divider orientation="left" orientationMargin={screens.xs ? 0 : 20}>
            Feature Points
          </Divider>

          <Form.List name="points">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Space
                    key={key}
                    style={{
                      display: "flex",
                      marginBottom: 8,
                      width: "100%"
                    }}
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
                      style={{ width: "100%" }}
                    >
                      <Input placeholder="Enter feature point" />
                    </Form.Item>
                    {fields.length > 1 && (
                      <MinusCircleOutlined
                        onClick={() => remove(name)}
                        style={{ fontSize: "16px" }}
                      />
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
            <Space
              wrap={screens.xs}
              style={{
                width: screens.xs ? "100%" : "auto",
                justifyContent: screens.xs ? "center" : "flex-start"
              }}
            >
              <Button
                type="primary"
                htmlType="submit"
                loading={isUpdating}
                icon={<SaveOutlined />}
                style={{
                  backgroundColor: "#006d75",
                  borderColor: "#006d75",
                  width: screens.xs ? "100%" : "auto",
                  marginBottom: screens.xs ? "8px" : 0
                }}
              >
                Save Changes
              </Button>
              <Button
                onClick={handleCancelClick}
                icon={<CloseOutlined />}
                style={{
                  width: screens.xs ? "100%" : "auto"
                }}
              >
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      ) : (
        <div className="hero-section-details">
          <Descriptions
            bordered
            column={getDescriptionColumns()}
            size={screens.xs ? "small" : "default"}
            layout={screens.xs ? "vertical" : "horizontal"}
            style={{
              overflowX: "auto",
              wordBreak: "break-word"
            }}
          >
            <Descriptions.Item label="Title">
              {heroData.title || "N/A"}
            </Descriptions.Item>
            <Descriptions.Item label="Highlighted Word">
              {heroData.highlightedWord || "N/A"}
            </Descriptions.Item>
            <Descriptions.Item label="Video URL" span={getDescriptionColumns()}>
              <Paragraph
                ellipsis={{ rows: 2, expandable: true, symbol: 'more' }}
                style={{ margin: 0 }}
              >
                {heroData.introVideoUrl || "N/A"}
              </Paragraph>
            </Descriptions.Item>
          </Descriptions>

          <Divider
            orientation="left"
            orientationMargin={screens.xs ? 0 : 20}
            style={{ marginTop: "24px" }}
          >
            Feature Points
          </Divider>

          {heroData.points && heroData.points.length > 0 ? (
            <List
              bordered
              dataSource={heroData.points}
              size={screens.xs ? "small" : "default"}
              renderItem={(item, index) => (
                <List.Item style={{ wordBreak: "break-word" }}>
                  <Space>
                    <Typography.Text mark>[{index + 1}]</Typography.Text>
                    <div style={{ whiteSpace: "normal" }}>{item}</div>
                  </Space>
                </List.Item>
              )}
            />
          ) : (
            <Text type="secondary">No feature points available</Text>
          )}

          <Divider
            orientation="left"
            orientationMargin={screens.xs ? 0 : 20}
            style={{ marginTop: "24px" }}
          >
            Hero Image
          </Divider>

          <div style={{ textAlign: "center" }}>
            {heroData.heroImage ? (
              <Image
                src={heroData.heroImage}
                alt="Hero Image"
                style={{
                  maxWidth: "100%",
                  maxHeight: "300px",
                  objectFit: "contain"
                }}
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