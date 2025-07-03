import React, { useState, useEffect, useRef } from "react";
import {
  Button,
  Modal,
  Form,
  Input,
  Card,
  Row,
  Col,
  Typography,
  Space,
  Upload,
  message,
  Popconfirm,
  Spin,
  Empty,
  Select
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  UploadOutlined,
  InboxOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
} from "@ant-design/icons";
import {
  useCreateBlogMutation,
  useGetAllBlogsQuery,
  useGetSingleBlogQuery,
  useUpdateBlogMutation,
  useDeleteBlogsMutation,
  useGetAllCoursesQuery
} from "../../../../frontend/src/Slices/AdminApi";
import { Link } from "react-router-dom";

const { Title, Paragraph, Text } = Typography;
const { Meta } = Card;

const AdminBlog = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [form] = Form.useForm();
  const [imageFile, setImageFile] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [sections, setSections] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentBlogId, setCurrentBlogId] = useState(null);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [blogToDelete, setBlogToDelete] = useState(null);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [existingImage, setExistingImage] = useState(null);
  const [existingVideo, setExistingVideo] = useState(null);
  const [deleteExistingImage, setDeleteExistingImage] = useState(false);
  const [deleteExistingVideo, setDeleteExistingVideo] = useState(false);

  const {
    data: blogs,
    isLoading: isLoadingBlogs,
    refetch: refetchBlogs,
  } = useGetAllBlogsQuery({});

  const [createBlog] = useCreateBlogMutation();
  const [updateBlog] = useUpdateBlogMutation();
  const [deleteBlog] = useDeleteBlogsMutation();
  const { data } = useGetAllCoursesQuery();
  const courses = data?.courses || [];
  console.log(courses, 'courses')


  const {
    data: blogDetails,
    isLoading: isLoadingBlogDetails,
    refetch: refetchBlogDetails,
  } = useGetSingleBlogQuery({ id: selectedBlog }, { skip: !selectedBlog });

  const showCreateModal = () => {
    form.resetFields();
    setImageFile(null);
    setVideoFile(null);
    setSections([]);
    setModalMode("create");
    setCurrentBlogId(null);
    setExistingImage(null);
    setExistingVideo(null);
    setDeleteExistingImage(false);
    setDeleteExistingVideo(false);
    setIsModalOpen(true);
  };

  const showEditModal = (blog) => {
    form.setFieldsValue({
      title: blog.title,
      description: blog.description,
      course: blog.course
    });
    setCurrentBlogId(blog._id);
    setSections(blog.sections || []);
    setModalMode("edit");
    setExistingImage(blog.imageUrl);
    setExistingVideo(blog.videoUrl);
    setImageFile(null);
    setVideoFile(null);
    setDeleteExistingImage(false);
    setDeleteExistingVideo(false);
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);

    // Reset image and video states when canceling
    if (modalMode === "edit") {
      const currentBlog = blogs.find(blog => blog._id === currentBlogId);
      setExistingImage(currentBlog?.imageUrl || null);
      setExistingVideo(currentBlog?.videoUrl || null);
      setDeleteExistingImage(false);
      setDeleteExistingVideo(false);
    }

    setImageFile(null);
    setVideoFile(null);
  };

  const showViewModal = (blog) => {
    setSelectedBlog(blog._id);
    setViewModalVisible(true);
  };

  const addSection = () => {
    setSections([...sections, { subtitle: "", subdescription: "" }]);
  };

  const removeSection = (index) => {
    const updated = [...sections];
    updated.splice(index, 1);
    setSections(updated);
  };

  const handleSectionChange = (index, field, value) => {
    const updated = [...sections];
    updated[index][field] = value;
    setSections(updated);
  };

  const handleSave = async () => {
    try {
      // Custom validation first
      if (!form.getFieldValue("title")) {
        message.error("Please add title!");
        return;
      }

      if (!form.getFieldValue("description")) {
        message.error("Please add description!");
        return;
      }

      if (!form.getFieldValue("course")) {
        message.error("Please select course!");
        return;
      }

      // Modified image validation
      if (modalMode === "create" && !imageFile) {
        message.error("Please add an image.");
        return;
      }
      if (modalMode === "edit" && !imageFile && !existingImage) {
        message.error("Please add an image.");
        return;
      }
      if (modalMode === "edit" && deleteExistingImage && !imageFile) {
        message.error("Please add an image.");
        return;
      }

      if (sections.length === 0) {
        message.error("Please add at least one subsection.");
        return;
      }

      const hasInvalidSection = sections.some(
        (section) =>
          !section.subtitle?.trim() || !section.subdescription?.trim()
      );
      if (hasInvalidSection) {
        message.error("Please fill in all subsection titles and descriptions.");
        return;
      }

      // Only run Ant Design validation if your custom checks pass
      const values = await form.validateFields();
      console.log(values, 'val')

      setIsLoading(true);

      const formData = new FormData();
      formData.append("title", values.title);
      formData.append("description", values.description);
      formData.append("course", values.course);
      formData.append("sections", JSON.stringify(sections));

      if (imageFile) formData.append("image", imageFile);
      if (videoFile) formData.append("video", videoFile);

      if (modalMode === "edit") {
        formData.append("deleteExistingImage", deleteExistingImage);
        formData.append("deleteExistingVideo", deleteExistingVideo);
        if (deleteExistingVideo && !videoFile) {
          formData.append("video", "");
        }
      }

      const response =
        modalMode === "create"
          ? await createBlog(formData).unwrap()
          : await updateBlog({ id: currentBlogId, data: formData }).unwrap();

      message.success(`Blog ${modalMode === "create" ? "created" : "updated"} successfully`);
      setIsModalOpen(false);
      form.resetFields();
      setImageFile(null);
      setVideoFile(null);
      setSections([]);
      setExistingImage(null);
      setExistingVideo(null);
      setDeleteExistingImage(false);
      setDeleteExistingVideo(false);
      refetchBlogs();
    } catch (err) {
      console.error("Error saving blog:", err);
      message.error(err?.message || "Failed to save blog.");
    } finally {
      setIsLoading(false);
    }
  };



  const showDeleteConfirm = (blog) => {
    setBlogToDelete(blog);
    setConfirmModalVisible(true);
  };

  const handleDelete = async () => {
    try {
      await deleteBlog({ id: blogToDelete._id }).unwrap();
      message.success("Blog deleted successfully");
      refetchBlogs();
    } catch (err) {
      message.error(`Failed to delete blog: ${err.message || "Unknown error"}`);
    } finally {
      setConfirmModalVisible(false);
      setBlogToDelete(null);
    }
  };

  const handleDeleteExistingImage = () => {
    setDeleteExistingImage(true);
    setExistingImage(null);
  };

  const handleDeleteExistingVideo = () => {
    setDeleteExistingVideo(true);
    setExistingVideo(null);
    setVideoFile(null);
  };

  console.log(sections, 'sections')

  return (
    <div style={{ padding: "24px" }}>
      <Row
        justify="space-between"
        align="middle"
        style={{ marginTop: 16, flexWrap: "wrap" }}
      >
        <Col></Col>
        <Col>
          <Button
            type="primary"
            onClick={showCreateModal}
            style={{
              marginBottom: "24px",
              backgroundColor: "#006d75",
              borderColor: "#006d75",
            }}
            icon={<PlusOutlined />}
          >
            Create Blog
          </Button>
        </Col>
      </Row>

      {isLoadingBlogs ? (
        <div style={{ textAlign: "center", padding: "50px" }}>
          <Spin size="large" />
        </div>
      ) : blogs && blogs.length > 0 ? (
        <Row gutter={[16, 16]}>
          {blogs.map((blog) => (
            <Col xs={24} sm={12} md={8} lg={6} key={blog._id}>
              <Card
                hoverable
                cover={
                  blog.imageUrl ? (
                    <div style={{ height: "200px", overflow: "hidden" }}>
                      <img
                        alt={blog.title}
                        src={blog.imageUrl}
                        style={{ width: "100%", objectFit: "cover" }}
                      />
                    </div>
                  ) : (
                    <div
                      style={{
                        height: "200px",
                        background: "#f0f2f5",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Typography.Text disabled>No Image</Typography.Text>
                    </div>
                  )
                }
                actions={[
                  <EyeOutlined
                    key="view"
                    onClick={() => showViewModal(blog)}
                  />,
                  <EditOutlined
                    key="edit"
                    onClick={() => showEditModal(blog)}
                  />,
                  <DeleteOutlined
                    key="delete"
                    onClick={() => showDeleteConfirm(blog)}
                    style={{ color: "#ff4d4f" }}
                  />,
                ]}
              >
                <Meta
                  title={blog.title}
                  description={
                    <Paragraph ellipsis={{ rows: 2 }}>
                      {blog.description}
                    </Paragraph>
                  }
                />
              </Card>
            </Col>
          ))}
        </Row>
      ) : (
        <Empty description="No blogs found" />
      )}

      <Modal
        title={modalMode === "create" ? "Create Blog" : "Edit Blog"}
        open={isModalOpen}
        onCancel={handleCancel}
        onOk={handleSave}
        okText="Save"
        okButtonProps={{
          style: {
            backgroundColor: "#006d75",
            borderColor: "#006d75",
          },
        }}
        confirmLoading={isLoading}
        width={800}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="title"
            label="Title"
            rules={[
              { required: true, message: "Please enter a blog title" },
              { max: 150, message: "Title cannot exceed 150 characters" }
            ]}
          >
            <Input
              placeholder="Enter blog title"
              maxLength={150}
              showCount
            />
          </Form.Item>

          <Form.Item
            name="course"
            label="Associated Course"
            rules={[{ required: true, message: "Please select a course" }]}
          >
            <Select placeholder="Select a course">
              {courses.map((course) => (
                <Select.Option key={course._id} value={course._id}>
                  {course.course_title}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[
              { required: true, message: "Please enter blog description" },
              { max: 300, message: "Description cannot exceed 300 characters" }
            ]}
          >
            <Input.TextArea
              rows={4}
              placeholder="Enter blog description"
              maxLength={300}
              showCount
            />
          </Form.Item>
          <Form.Item
            label="Blog Image"
            required={true}
            name="image"
            rules={[
              {
                validator: (_, value) =>
                  (!value && !existingImage) ?
                    Promise.reject(new Error('An image is required for the blog post')) :
                    Promise.resolve()
              }
            ]}
          >
            {modalMode === "edit" && existingImage && !deleteExistingImage ? (
              <div style={{ marginBottom: 16 }}>
                <div style={{ marginBottom: 8 }}>
                  <Text>Current Image:</Text>
                </div>
                <div style={{ position: "relative", display: "inline-block" }}>
                  <img
                    src={existingImage}
                    alt="Current blog image"
                    style={{
                      width: "100%",
                      maxWidth: "200px",
                      borderRadius: "4px",
                    }}
                  />
                  <Button
                    type="primary"
                    danger
                    icon={<DeleteOutlined />}
                    size="small"
                    style={{
                      position: "absolute",
                      top: "8px",
                      right: "8px",
                    }}
                    onClick={handleDeleteExistingImage}
                  />
                </div>
                <div style={{ marginTop: 8 }}>
                  <Text type="secondary">
                    You can upload a new image to replace the current one
                  </Text>
                </div>
              </div>
            ) : (
              <Upload.Dragger
                name="image"
                accept="image/*"
                beforeUpload={(file) => {
                  const isValidType = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type);

                  if (!isValidType) {
                    message.error('You can only upload JPG/PNG/WEBP/GIF files!');
                    return Upload.LIST_IGNORE;
                  }


                  setImageFile(file);
                  return false;
                }}
                onRemove={() => setImageFile(null)}
                fileList={imageFile ? [imageFile] : []}
                maxCount={1}
              >
                <p className="ant-upload-drag-icon">
                  <InboxOutlined />
                </p>
                <p className="ant-upload-text">
                  Click or drag image to this area to upload
                </p>
                <p className="ant-upload-hint">
                  Support for JPG, PNG, WEBP or GIF files (max 5MB)
                </p>
              </Upload.Dragger>
            )}
          </Form.Item>

          <Form.Item
            label="Blog Video (Optional)"
            name="video"
            rules={[
              {
                validator: (_, value) => {
                  if (videoFile && !['video/mp4', 'video/quicktime'].includes(videoFile.type)) {
                    return Promise.reject(new Error('Only MP4/MOV videos are allowed'));
                  }

                  return Promise.resolve();
                }
              }
            ]}
          >
            {modalMode === "edit" && existingVideo && !deleteExistingVideo ? (
              <div style={{ marginBottom: 16 }}>
                <div style={{ marginBottom: 8 }}>
                  <Text>Current Video:</Text>
                </div>
                <div style={{ position: "relative", display: "inline-block", width: "100%" }}>
                  <video
                    src={
                      existingVideo.match(/^https?:\/\//)
                        ? existingVideo
                        : `https://${existingVideo}`
                    }
                    controls
                    style={{
                      width: "100%",
                      maxWidth: "400px",
                      borderRadius: "4px",
                    }}
                  />
                  <Button
                    type="primary"
                    danger
                    icon={<DeleteOutlined />}
                    size="small"
                    style={{
                      position: "absolute",
                      top: "8px",
                      right: "8px",
                    }}
                    onClick={handleDeleteExistingVideo}
                  />
                </div>
                <div style={{ marginTop: 8 }}>
                  <Text type="secondary">
                    You can delete the current video or upload a new one to replace it
                  </Text>
                </div>
              </div>
            ) : (
              <Upload.Dragger
                name="video"
                accept="video/mp4,video/quicktime"
                beforeUpload={(file) => {
                  const isValidType = ['video/mp4', 'video/quicktime'].includes(file.type);
                  const isLt50MB = file.size / 1024 / 1024 < 50;

                  if (!isValidType) {
                    message.error('You can only upload MP4/MOV files!');
                    return Upload.LIST_IGNORE;
                  }


                  setVideoFile(file);
                  setDeleteExistingVideo(false);
                  return false;
                }}
                onRemove={() => {
                  setVideoFile(null);
                  if (modalMode === "edit" && existingVideo) {
                    setDeleteExistingVideo(true);
                  }
                }}
                fileList={videoFile ? [videoFile] : []}
                maxCount={1}
              >
                <p className="ant-upload-drag-icon">
                  <InboxOutlined />
                </p>
                <p className="ant-upload-text">
                  {modalMode === "edit" && existingVideo && deleteExistingVideo
                    ? "Video will be removed. Click here to upload a new one instead."
                    : "Click or drag video to this area to upload"}
                </p>
                <p className="ant-upload-hint">
                  Support for MP4 or MOV files (max 50MB)
                </p>
              </Upload.Dragger>
            )}
          </Form.Item>

          <Form.Item
            label="Sub Sections"
          >
            {sections.map((section, index) => (
              <Space
                key={index}
                direction="vertical"
                style={{
                  display: "block",
                  marginBottom: 16,
                  padding: "12px",
                  border: "1px solid #d9d9d9",
                  borderRadius: "6px",
                  backgroundColor: "#fafafa"
                }}
              >
                <Input
                  placeholder="Subtitle *"
                  value={section.subtitle}
                  maxLength={300}
                  onChange={(e) =>
                    handleSectionChange(index, "subtitle", e.target.value)
                  }
                  status={
                    !section.subtitle || section.subtitle.trim() === "" ? "error" :
                      section.subtitle.length >= 300 ? "warning" : ""
                  }
                  showCount={{
                    formatter: ({ count, maxLength }) => `${count}/${maxLength}`,
                    max: 300
                  }}
                />
                <Input.TextArea
                  placeholder="Subdescription *"
                  rows={2}
                  value={section.subdescription}
                  onChange={(e) => {
                    if (e.target.value.length <= 500) {
                      handleSectionChange(index, "subdescription", e.target.value);
                    }
                  }}
                  style={{ marginTop: 8 }}
                  status={
                    !section.subdescription ||
                      section.subdescription.trim() === "" ? "error" :
                      section.subdescription.length >= 500 ? "warning" : ""
                  }
                  showCount={{
                    formatter: ({ count, maxLength }) => `${count}/${maxLength}`,
                    max: 500
                  }}
                  maxLength={500}
                />
                <Button
                  danger
                  type="text"
                  icon={<DeleteOutlined />}
                  onClick={() => removeSection(index)}
                  style={{ marginTop: 8 }}
                >
                  Remove Section
                </Button>
              </Space>
            ))}
            <Button
              type="dashed"
              onClick={addSection}
              icon={<PlusOutlined />}
              block
              style={{ marginTop: sections.length > 0 ? 16 : 0 }}
            >
              Add Section
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Delete Blog"
        open={confirmModalVisible}
        onOk={handleDelete}
        onCancel={() => setConfirmModalVisible(false)}
        okText="Delete"
        okType="danger"
      >
        <p>Are you sure you want to delete this blog post?</p>
        <p>This action cannot be undone.</p>
      </Modal>

      <Modal
        title="Blog Details"
        open={viewModalVisible}
        onCancel={() => setViewModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setViewModalVisible(false)}>
            Close
          </Button>,
        ]}
        width={800}
      >
        {selectedBlog && blogDetails ? (
          <BlogDetailsView blog={blogDetails} />
        ) : (
          <div style={{ textAlign: "center", padding: "20px" }}>
            <Spin />
          </div>
        )}
      </Modal>
    </div>
  );
};

const BlogDetailsView = ({ blog }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const videoElement = videoRef.current;
    if (videoElement) {
      const handlePlay = () => setIsPlaying(true);
      const handlePause = () => setIsPlaying(false);

      videoElement.addEventListener("play", handlePlay);
      videoElement.addEventListener("pause", handlePause);

      return () => {
        videoElement.removeEventListener("play", handlePlay);
        videoElement.removeEventListener("pause", handlePause);
      };
    }
  }, [videoRef.current]);

  const getFormattedVideoUrl = (url) => {
    if (!url) return "";

    if (url.match(/^https?:\/\//)) {
      return url;
    }

    return `https://${url}`;
  };

  return (
    <div className="blog-detail-wrapper">
      <Title level={2}>{blog.title}</Title>
      <Title level={2}>Associate course-{blog.course.course_title}</Title>


      {blog.imageUrl && (
        <div style={{ margin: "16px 0" }}>
          <img
            src={blog.imageUrl}
            alt={blog.title}
            style={{
              width: "100%",
              maxHeight: "400px",
              objectFit: "cover",
              borderRadius: "8px",
            }}
          />
        </div>
      )}

      <Paragraph style={{ fontSize: "16px", marginTop: "16px" }}>
        {blog.description}
      </Paragraph>

      {blog.videoUrl && (
        <div style={{ margin: "24px 0" }}>
          <div
            style={{
              position: "relative",
              width: "100%",
              maxWidth: "900px",
              aspectRatio: "16/9",
              borderRadius: "8px",
              overflow: "hidden",
              background: "#000",
            }}
          >
            <video
              ref={videoRef}
              src={getFormattedVideoUrl(blog.videoUrl)}
              controls
              controlsList="nodownload"
              poster={blog.imageUrl}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                borderRadius: "8px",
              }}
            />
          </div>
        </div>
      )}

      {blog.sections && blog.sections.length > 0 && (
        <div style={{ marginTop: "32px" }}>
          {blog.sections.map((section, index) => (
            <div key={index} style={{ marginBottom: "24px" }}>
              <Title level={4}>{section.subtitle}</Title>
              <Paragraph>{section.subdescription}</Paragraph>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: "24px", color: "#888", fontSize: "14px" }}>
        <p>
          Published:{" "}
          {new Date(blog.createdAt).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })}
        </p>

        {blog.updatedAt !== blog.createdAt && (
          <p>
            Updated:{" "}
            {new Date(blog.updatedAt).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
            })}
          </p>
        )}
      </div>
    </div>
  );
};

export default AdminBlog;
