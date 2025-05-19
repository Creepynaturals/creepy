import {
  Upload,
  List,
  Image,
  Popconfirm,
  Button,
  message,
  Typography,
  Card,
  Row,
  Col,
} from "antd";
import {
  useGetGalleryImagesQuery,
  useUploadGalleryImageMutation,
  useDeleteGalleryImageMutation,
} from "../../../../frontend/src/Slices/AdminApi";
import { DeleteOutlined, UploadOutlined } from "@ant-design/icons";
const { Title } = Typography;

const GallerySection = () => {
  const { data, isLoading, refetch } = useGetGalleryImagesQuery();
  const [uploadImage] = useUploadGalleryImageMutation();
  const [deleteImage] = useDeleteGalleryImageMutation();

  const handleUpload = async ({ file, onSuccess, onError }) => {
    const formData = new FormData();
    formData.append("coverImage", file);

    if (!file.type.startsWith("image/")) {
      message.error("Only image files are allowed!");
      return onError();
    }

    if (file.size > 5 * 1024 * 1024) {
      message.error("Image must be smaller than 5MB!");
      return onError();
    }

    try {
      const response = await uploadImage(formData).unwrap();
      message.success(response.message || "Image uploaded successfully");
      if (response.data && Array.isArray(response.data)) {
        refetch();
        onSuccess();
      } else {
        throw new Error("Unexpected response format");
      }
    } catch (err) {
      console.error("Upload error details:", err);
      const errorMessage =
        err.data?.message ||
        err.data?.error ||
        "Upload failed. Please try again.";
      message.error(errorMessage);
      onError();
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteImage(id).unwrap();
      message.success("Image deleted successfully");
      refetch();
    } catch (err) {
      console.error("Delete error:", err);
      message.error(err.data?.message || "Delete failed");
    }
  };

  // Define responsive breakpoints for the grid
  const getResponsiveColumns = () => {
    return {
      xs: 24, // Extra small screens (phones) - 1 card per row
      sm: 12, // Small screens (tablets) - 2 cards per row
      md: 8, // Medium screens - 3 cards per row
      lg: 6, // Large screens - 4 cards per row
      xl: 6, // Extra large screens - 4 cards per row
    };
  };

  return (
    <Card style={{ marginTop: 50 }}>
      <Title level={3}>Gallery Management</Title>

      <Upload
        customRequest={handleUpload}
        showUploadList={false}
        multiple={false}
        accept="image/*"
        beforeUpload={(file) => {
          const isImage = file.type.startsWith("image/");
          if (!isImage) {
            message.error("You can only upload image files!");
          }
          const isLt5MB = file.size / 1024 / 1024 < 5;
          if (!isLt5MB) {
            message.error("Image must be smaller than 5MB!");
          }
          return isImage && isLt5MB;
        }}
      >
        <Button icon={<UploadOutlined />}>Upload Image</Button>
      </Upload>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {isLoading ? (
          <Col span={24}>
            <Card loading={true} />
          </Col>
        ) : (
          (data?.data || []).map((item) => (
            <Col key={item._id} {...getResponsiveColumns()}>
              <Card
                style={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                }}
                bodyStyle={{
                  flex: 1,
                  padding: 0,
                  display: "flex",
                  flexDirection: "column",
                }}
                cover={
                  <div
                    style={{
                      height: 200,
                      overflow: "hidden",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Image
                      src={item.url}
                      style={{
                        objectFit: "cover",
                        width: "100%",
                        height: "100%",
                      }}
                      preview={{ mask: null }}
                    />
                  </div>
                }
                actions={[
                  <Popconfirm
                    title="Are you sure you want to delete this image?"
                    onConfirm={() => handleDelete(item._id)}
                    okText="Yes"
                    cancelText="No"
                    placement="top"
                  >
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      style={{ border: "none" }}
                    />
                  </Popconfirm>,
                ]}
              />
            </Col>
          ))
        )}
      </Row>
    </Card>
  );
};

export default GallerySection;
