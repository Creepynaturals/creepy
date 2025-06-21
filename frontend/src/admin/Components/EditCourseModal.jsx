import React, { useState, useEffect } from "react";
import {
  Modal,
  Form,
  Input,
  InputNumber,
  Button,
  Upload,
  message,
  Collapse,
  Select,
  Spin,
  Typography,
  Divider,
  List,
  Card,
  Space,
  Tooltip,
} from "antd";
import {
  PlusOutlined,
  UploadOutlined,
  DeleteOutlined,
  EditOutlined,
  PlayCircleOutlined,
  FilePdfOutlined,
} from "@ant-design/icons";
import {
  useUpdateCourseMutation,
  useDeleteLessonMutation,
  useDeleteVideoFromLessonMutation
} from "../../../../frontend/src/Slices/AdminApi";

const { Panel } = Collapse;
const { TextArea } = Input;
const { Title } = Typography;
const { confirm } = Modal;

const EditCourseModal = ({
  isOpen,
  onClose,
  courseData,
  categories,
  onCourseUpdated,
}) => {
  const [form] = Form.useForm();
  const [courseImage, setCourseImage] = useState([]);
  const [coursePdf, setCoursePdf] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [videoFiles, setVideoFiles] = useState({});
  const [pdfFiles, setPdfFiles] = useState({});
  const [editingFileName, setEditingFileName] = useState(null);
  const [newFileName, setNewFileName] = useState("");
  const [updateCourse, { isLoading }] = useUpdateCourseMutation();
  const [deleteLesson] = useDeleteLessonMutation();
  const [deleteVideo] = useDeleteVideoFromLessonMutation();

  console.log(courseData, "course-data");

  // File validation functions
  const validateVideoFile = (file) => {
    const validVideoTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/webm', 'video/mkv'];
    const isValidType = validVideoTypes.includes(file.type);

    if (!isValidType) {
      message.error('Please upload a valid video file (MP4, AVI, MOV, WMV, FLV, WebM, MKV)');
      return false;
    }
    // Removed size restriction for videos
    return true;
  };

  const validatePdfFile = (file, maxSizeMB = 20) => {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isValidSize = file.size / 1024 / 1024 < maxSizeMB;

    if (!isPdf) {
      message.error('Please upload a valid PDF file');
      return false;
    }
    if (!isValidSize) {
      message.error(`PDF file size must be smaller than ${maxSizeMB}MB`);
      return false;
    }
    return true;
  };

  useEffect(() => {
    if (courseData) {
      form.setFieldsValue({
        course_title: courseData.course_title?.replace(/"/g, ""),
        course_description: courseData.course_description,
        price: courseData.price,
        category: courseData.category._id,
      });

      if (courseData.course_image) {
        setCourseImage([
          {
            uid: "-1",
            name: "course_image",
            status: "done",
            url: courseData.course_image,
          },
        ]);
      }

      if (courseData.course_pdf) {
        setCoursePdf([
          {
            uid: "-2",
            name: "course_pdf",
            status: "done",
            url: courseData.course_pdf,
          },
        ]);
      }

      // Initialize lessons with proper video and attachment arrays
      const initializedLessons = (courseData.lessons || []).map((lesson, index) => ({
        ...lesson,
        videos: lesson.video_url ? [{
          uid: `existing-video-${index}`,
          name: typeof lesson.video_url === "string" ? lesson.video_url.split("/").pop() : "video.mp4",
          status: "done",
          url: lesson.video_url,
          isExisting: true
        }] : [],
        attachments: lesson.attachments?.map((att, attIndex) => ({
          ...att,
          uid: `existing-pdf-${index}-${attIndex}`,
          name: att.pdf_url ? att.pdf_url.split("/").pop() : att.name,
          status: "done",
          isExisting: true
        })) || []
      }));

      setLessons(initializedLessons);
    }
  }, [courseData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      console.log("Form values:", values);

      if (!lessons || lessons.length === 0) {
        message.error("Please add at least one lesson");
        return;
      }

      console.log("Preparing form data for course update");
      const formData = new FormData();

      formData.append("course_title", values.course_title);
      formData.append("course_description", values.course_description);
      formData.append("price", values.price);
      formData.append("category", values.category);

      if (courseImage && courseImage.length > 0) {
        formData.append(
          "course_image",
          courseImage[0].originFileObj || courseImage[0]
        );
      }

      if (coursePdf && coursePdf.length > 0) {
        formData.append(
          "course_pdf",
          coursePdf[0].originFileObj || coursePdf[0]
        );
      }

      // Process lessons with proper indexing
      lessons.forEach((lesson, index) => {
        formData.append(
          `lessons[${index}][title]`,
          lesson.title || `Lesson ${index + 1}`
        );
        formData.append(`lessons[${index}][duration]`, lesson.duration || "0");
        formData.append(
          `lessons[${index}][description]`,
          lesson.description || ""
        );

        // Include lesson ID if it exists (for existing lessons)
        if (lesson._id) {
          formData.append(`lessons[${index}][_id]`, lesson._id);
        }

        // Handle videos for this specific lesson
        if (lesson.videos && lesson.videos.length > 0) {
          lesson.videos.forEach((video, videoIndex) => {
            // Handle new video files - CRITICAL: Use lesson index in filename
            if (video.originFileObj) {
              const renamedFile = new File(
                [video.originFileObj],
                `lesson_${index}_${video.originFileObj.name}`,
                { type: video.originFileObj.type }
              );
              formData.append("lesson_videos", renamedFile);
            } else if (video instanceof File) {
              const renamedFile = new File(
                [video],
                `lesson_${index}_${video.name}`,
                { type: video.type }
              );
              formData.append("lesson_videos", renamedFile);
            }

            // Handle existing video URLs (preserve existing videos)
            if (video.url && video.isExisting) {
              formData.append(`lessons[${index}][video_urls][${videoIndex}]`, video.url);
            }

            // Add video display names
            if (video.displayName || video.name) {
              formData.append(`lesson_video_names[${index}][${videoIndex}]`, video.displayName || video.name);
            }
          });
        }

        // Handle backward compatibility for single video_url
        if (lesson.video_url && (!lesson.videos || lesson.videos.length === 0)) {
          if (Array.isArray(lesson.video_url)) {
            lesson.video_url.forEach((url, urlIndex) => {
              formData.append(`lessons[${index}][video_urls][${urlIndex}]`, url);
            });
          } else {
            formData.append(`lessons[${index}][video_url]`, lesson.video_url);
          }
        }

        // Handle attachments (PDFs) for this specific lesson
        if (lesson.attachments && lesson.attachments.length > 0) {
          const attachment = lesson.attachments[0]; // Only take the first attachment

          if (attachment.originFileObj) {
            const renamedFile = new File(
              [attachment.originFileObj],
              `lesson_${index}_${attachment.originFileObj.name}`,
              { type: attachment.originFileObj.type }
            );
            formData.append("lesson_pdfs", renamedFile);
          } else if (attachment instanceof File) {
            const renamedFile = new File(
              [attachment],
              `lesson_${index}_${attachment.name}`,
              { type: attachment.type }
            );
            formData.append("lesson_pdfs", renamedFile);
          } else if (attachment.pdf_url && attachment.isExisting) {
            // Preserve existing PDF
            formData.append(
              `lessons[${index}][attachments][0][pdf_url]`,
              attachment.pdf_url
            );
          }

          // Add PDF display name
          if (attachment.displayName || attachment.name) {
            formData.append(`lesson_pdf_names[${index}][0]`, attachment.displayName || attachment.name);
          }
        }
      });

      // Debug: Log FormData entries
      console.log("FormData Entries:");
      for (let pair of formData.entries()) {
        console.log(pair[0], pair[1] instanceof File ? `File: ${pair[1].name}` : pair[1]);
      }

      console.log("Submitting updated course data to API");
      const response = await updateCourse({
        courseId: courseData._id,
        formData,
      }).unwrap();

      console.log("API Response:", response);
      message.success("Course updated successfully");

      onCourseUpdated();
      onClose();
    } catch (error) {
      console.error("Failed to update course:", error);
      message.error(
        "Failed to update course: " + (error.data?.message || "Unknown error")
      );
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    Modal.confirm({
      title: "Are you sure you want to delete this lesson?",
      content: "This action cannot be undone.",
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      async onOk() {
        try {
          await deleteLesson({
            courseId: courseData._id,
            lessonIds: [lessonId],
          }).unwrap();

          message.success("Lesson deleted successfully");
          onCourseUpdated();
        } catch (error) {
          message.error("Failed to delete lesson");
        }
      },
    });
  };

  const handleImageChange = (info) => {
    console.log("Upload Info:", info);

    if (info.file.status === "removed") {
      setCourseImage([]);
      console.log("Image removed");
      return;
    }

    console.log("File List:", info.fileList);
    setCourseImage(info.fileList.map((file) => file.originFileObj || file));
  };

  const handlePdfChange = (info) => {
    console.log("PDF Upload Info:", info);

    if (info.file.status === "removed") {
      setCoursePdf([]);
      console.log("PDF removed");
      return;
    }

    const file = info.fileList[0];
    if (file) {
      if (file.type !== "application/pdf") {
        message.error("Only PDF files are allowed");
        return;
      }

      if (file.size > 20 * 1024 * 1024) { // Changed to 20MB
        message.error("PDF file size should not exceed 20MB");
        return;
      }
    }

    setCoursePdf(info.fileList);
  };

  const handleAddLesson = () => {
    setLessons([
      ...lessons,
      {
        _id: Date.now().toString(),
        title: "",
        description: "",
        duration: 0,
        videos: [],
        attachments: [],
      },
    ]);
  };

  const handleLessonChange = (index, key, value) => {
    setLessons((prevLessons) => {
      const updatedLessons = [...prevLessons];
      updatedLessons[index] = { ...updatedLessons[index], [key]: value };
      return updatedLessons;
    });
  };

  // Handle multiple video uploads
  const handleVideoUpload = (index, { file, fileList }) => {
    if (file.status === 'removed') {
      const currentVideos = lessons[index].videos || [];
      const updatedVideos = currentVideos.filter(video => video.uid !== file.uid);
      handleLessonChange(index, "videos", updatedVideos);
      console.log(`Video removed from lesson ${index}`);
      return;
    }

    if (validateVideoFile(file)) {
      const currentVideos = lessons[index].videos || [];
      const existingVideoIndex = currentVideos.findIndex(video => video.uid === file.uid);

      if (existingVideoIndex === -1) {
        const updatedVideos = [...currentVideos, file];
        handleLessonChange(index, "videos", updatedVideos);
        console.log(`Video uploaded for lesson ${index}:`, file);
      }
    }
  };

  // Handle single PDF upload - Modified to allow only one PDF
  const handlePdfUpload = (index, { file, fileList }) => {
    if (file.status === 'removed') {
      handleLessonChange(index, "attachments", []);
      console.log(`PDF attachment removed from lesson ${index}:`, file);
      return;
    }

    if (file.status !== 'removed' && validatePdfFile(file, 20)) { // Changed to 20MB
      // Only allow one PDF attachment
      if (fileList.length > 1) {
        message.error("Only one PDF attachment is allowed per lesson");
        return;
      }

      handleLessonChange(index, "attachments", [file]);
      console.log(`PDF uploaded for lesson ${index}:`, file);
    }
  };

  const removeVideo = (lessonIndex, normalizedUrl, lessonId, courseId) => {
    console.log(normalizedUrl, 'url')
    confirm({
      title: "Are you sure you want to delete this video?",
      content: "This action cannot be undone.",
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          // Store original lessons state for rollback
          const originalLessons = [...lessons];

          // Optimistic UI update
          const updatedLessons = [...lessons];
          updatedLessons[lessonIndex].video_url = updatedLessons[lessonIndex].video_url.filter(
            url => url !== videoUrl
          );
          setLessons(updatedLessons);

          // Call backend with the specific video URL
          await deleteVideo({
            courseId,
            lessonId,
            body: { videoUrl: normalizedUrl } // Make sure we're sending the specific URL
          }).unwrap();

          message.success("Video removed successfully");
        } catch (error) {
          console.error("Failed to delete video:", error);
          // Rollback UI changes on error
          setLessons(originalLessons);
          message.error("Error deleting video");
        }
      }
    });
  };






  // Remove individual attachment
  const removeAttachment = (lessonIndex, attachmentUid) => {
    handleLessonChange(lessonIndex, "attachments", []);
    message.success("Attachment removed successfully");
  };

  // Edit file name functions
  const startEditFileName = (fileId, currentName) => {
    setEditingFileName(fileId);
    setNewFileName(currentName);
  };

  const saveFileName = (lessonIndex, fileUid, fileType) => {
    if (!newFileName.trim()) {
      message.error("File name cannot be empty");
      return;
    }

    const updatedLessons = [...lessons];

    if (fileType === 'video') {
      const videoIndex = updatedLessons[lessonIndex].videos.findIndex(video => video.uid === fileUid);
      if (videoIndex !== -1) {
        updatedLessons[lessonIndex].videos[videoIndex] = {
          ...updatedLessons[lessonIndex].videos[videoIndex],
          displayName: newFileName
        };
      }
    } else if (fileType === 'pdf') {
      const attachmentIndex = updatedLessons[lessonIndex].attachments.findIndex(attachment => attachment.uid === fileUid);
      if (attachmentIndex !== -1) {
        updatedLessons[lessonIndex].attachments[attachmentIndex] = {
          ...updatedLessons[lessonIndex].attachments[attachmentIndex],
          displayName: newFileName
        };
      }
    }

    setLessons(updatedLessons);
    setEditingFileName(null);
    setNewFileName("");
    message.success("File name updated successfully");
  };

  const cancelEditFileName = () => {
    setEditingFileName(null);
    setNewFileName("");
  };

  // When loading your data, transform the URLs into video objects
  const transformedLessons = lessons.map(lesson => ({
    ...lesson,
    videos: lesson.video_url?.map((url, i) => ({
      uid: `video-${i}`,
      url: url.startsWith('http') ? url : `https://${url}`,
      name: url.split('/').pop() // Extract filename from URL
    })) || []
  }));

  return (
    <Modal
      title="Edit Course"
      open={isOpen}
      onCancel={onClose}
      width={800}
      footer={[
        <Button key="cancel" onClick={onClose}>
          Cancel
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={isLoading}
          onClick={handleSubmit}
          style={{
            backgroundColor: "#006d75",
            borderColor: "#006d75",
          }}
        >
          Update Course
        </Button>,
      ]}
    >
      <Spin spinning={isLoading}>
        <Form form={form} layout="vertical">
          <Collapse defaultActiveKey={["courseDetails"]} accordion>
            <Panel header="Course Details" key="courseDetails">
              <Form.Item
                name="course_title"
                label="Course Title"
                rules={[
                  { required: true, message: "Please enter course title" },
                ]}
              >
                <Input placeholder="Enter course title" />
              </Form.Item>

              <Form.Item
                name="category"
                label="Category"
                rules={[
                  { required: true, message: "Please select a category" },
                ]}
              >
                <Select placeholder="Select category">
                  {categories?.map((cat) => (
                    <Select.Option key={cat._id} value={cat._id}>
                      {cat.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                name="course_description"
                label="Description"
                rules={[
                  {
                    required: true,
                    message: "Please enter course description",
                  },
                ]}
              >
                <TextArea rows={4} placeholder="Enter course description" />
              </Form.Item>

              <Form.Item
                name="price"
                label="Price (₹)"
                rules={[{ required: true, message: "Please enter price" }]}
              >
                <InputNumber min={0} style={{ width: "100%" }} />
              </Form.Item>

              <Form.Item label="Course Image" name="course_image">
                <Upload
                  maxCount={1}
                  listType="picture-card"
                  beforeUpload={() => false}
                  fileList={courseImage}
                  onChange={handleImageChange}
                >
                  {courseImage.length ? null : (
                    <div>
                      <PlusOutlined />
                      <div style={{ marginTop: 8 }}>Upload</div>
                    </div>
                  )}
                </Upload>
              </Form.Item>

              <Form.Item label="Course PDF" name="course_pdf">
                <Upload
                  maxCount={1}
                  beforeUpload={() => false}
                  onChange={handlePdfChange}
                  fileList={coursePdf}
                  accept=".pdf"
                >
                  <Button icon={<UploadOutlined />}>Upload PDF</Button>
                </Upload>
              </Form.Item>
            </Panel>

            <Panel header="Lessons" key="lessons">
              {lessons.map((lesson, index) => (
                <div key={lesson._id}>
                  <Collapse>
                    <Panel
                      header={lesson.title || `Lesson ${index + 1}`}
                      key={index}
                      extra={
                        <Button
                          icon={<DeleteOutlined />}
                          onClick={() => handleDeleteLesson(lesson._id)}
                          danger
                        />
                      }
                    >
                      <Form.Item label="Lesson Title">
                        <Input
                          value={lesson.title}
                          onChange={(e) =>
                            handleLessonChange(index, "title", e.target.value)
                          }
                        />
                      </Form.Item>

                      <Form.Item label="Lesson Description">
                        <TextArea
                          value={lesson.description}
                          onChange={(e) =>
                            handleLessonChange(
                              index,
                              "description",
                              e.target.value
                            )
                          }
                          rows={3}
                        />
                      </Form.Item>

                      <Form.Item label="Duration (minutes)">
                        <InputNumber
                          min={0}
                          value={lesson.duration}
                          onChange={(value) =>
                            handleLessonChange(index, "duration", value)
                          }
                          style={{ width: "100%" }}
                        />
                      </Form.Item>

                      <Form.Item label="Upload Videos" required>
                        <Upload
                          accept="video/mp4,video/avi,video/mov,video/wmv,video/flv,video/webm,video/mkv"
                          beforeUpload={() => false}
                          onChange={(info) => handleVideoUpload(index, info)}
                          multiple={true}
                          fileList={lesson.videos?.map((video, videoIndex) => ({
                            uid: video.uid || `video-${index}-${videoIndex}`,
                            name: video.displayName || video.name,
                            status: "done",
                          })) || []}
                        >
                          <Button icon={<UploadOutlined />}>
                            Upload Videos
                          </Button>
                        </Upload>

                        {/* Display uploaded videos */}
                        {lesson.video_url && lesson.video_url.length > 0 && (
                          <div style={{ marginTop: '16px' }}>
                            <h4>Uploaded Videos:</h4>
                            <List
                              size="small"
                              dataSource={lesson.video_url}
                              renderItem={(videoUrl, videoIndex) => {
                                const normalizedUrl = videoUrl.startsWith("http")
                                  ? videoUrl
                                  : `https://${videoUrl}`;

                                const fileName = normalizedUrl.split("/").pop();
                                console.log(normalizedUrl, 'url')
                                console.log(lesson.video_url)

                                return (
                                  <List.Item key={videoIndex}>
                                    <Card size="small" style={{ width: '100%' }}>
                                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                          <PlayCircleOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                                          <span>{fileName}</span>
                                        </div>
                                        <Space>
                                          <Tooltip title="Remove video">
                                            <Button
                                              size="small"
                                              danger
                                              icon={<DeleteOutlined />}
                                              onClick={() =>
                                                removeVideo(index, normalizedUrl, lesson._id, courseData._id)
                                              }
                                            />
                                          </Tooltip>
                                        </Space>
                                      </div>
                                    </Card>
                                  </List.Item>
                                );
                              }}
                            />
                          </div>
                        )}

                      </Form.Item>

                      <Form.Item label="PDF Attachment (Single file only)">
                        <Upload
                          accept=".pdf,application/pdf"
                          beforeUpload={() => false}
                          onChange={(info) => handlePdfUpload(index, info)}
                          maxCount={1}
                          fileList={lesson.attachments?.map((file, fileIndex) => ({
                            uid: file.uid || `attachment-${index}-${fileIndex}`,
                            name: file.displayName || file.name,
                            status: "done",
                          })) || []}
                        >
                          <Button icon={<UploadOutlined />}>
                            Upload PDF (Max 20MB)
                          </Button>
                        </Upload>

                        {/* Display uploaded PDF */}
                        {lesson.attachments && lesson.attachments.length > 0 && (
                          <div style={{ marginTop: '16px' }}>
                            <h4>Uploaded Attachment:</h4>
                            <List
                              size="small"
                              dataSource={lesson.attachments}
                              renderItem={(attachment, attachmentIndex) => (
                                <List.Item>
                                  <Card size="small" style={{ width: '100%' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                      <div style={{ display: 'flex', alignItems: 'center' }}>
                                        <FilePdfOutlined style={{ marginRight: '8px', color: '#ff4d4f' }} />
                                        {editingFileName === `pdf-${index}-${attachmentIndex}` ? (
                                          <Space>
                                            <Input
                                              size="small"
                                              value={newFileName}
                                              onChange={(e) => setNewFileName(e.target.value)}
                                              style={{ width: '200px' }}
                                            />
                                            <Button
                                              size="small"
                                              type="primary"
                                              onClick={() => saveFileName(index, attachment.uid, 'pdf')}
                                            >
                                              Save
                                            </Button>
                                            <Button
                                              size="small"
                                              onClick={cancelEditFileName}
                                            >
                                              Cancel
                                            </Button>
                                          </Space>
                                        ) : (
                                          <span>{attachment.displayName || attachment.name}</span>
                                        )}
                                      </div>
                                      <Space>
                                        <Tooltip title="Edit name">
                                          <Button
                                            size="small"
                                            icon={<EditOutlined />}
                                            onClick={() => startEditFileName(`pdf-${index}-${attachmentIndex}`, attachment.displayName || attachment.name)}
                                          />
                                        </Tooltip>
                                        <Tooltip title="Remove attachment">
                                          <Button
                                            size="small"
                                            danger
                                            icon={<DeleteOutlined />}
                                            onClick={() => removeAttachment(index, attachment.uid)}
                                          />
                                        </Tooltip>
                                      </Space>
                                    </div>
                                  </Card>
                                </List.Item>
                              )}
                            />
                          </div>
                        )}
                      </Form.Item>
                    </Panel>
                  </Collapse>
                  <Divider />
                </div>
              ))}

              <Button
                type="dashed"
                onClick={handleAddLesson}
                icon={<PlusOutlined />}
              >
                Add Lesson
              </Button>
            </Panel>
          </Collapse>
        </Form>
      </Spin>
    </Modal>
  );
};

export default EditCourseModal;