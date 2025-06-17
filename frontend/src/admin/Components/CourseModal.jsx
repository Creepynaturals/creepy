import React, { useState, useEffect } from "react";
import {
  Modal,
  Button,
  Input,
  Select,
  Form,
  Upload,
  Steps,
  Divider,
  message,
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
  FilePdfOutlined
} from "@ant-design/icons";
import { useAddCourseMutation } from "../../../../frontend/src/Slices/AdminApi";

const { Option } = Select;
const { Step } = Steps;

const CourseModal = ({
  isCourseModalOpen,
  isLessonsModalOpen,
  onCloseCourse,
  onCloseLessons,
  onNext,
  onCourseCreated,
  categories,
}) => {
  const [form] = Form.useForm();
  const [courseImage, setCourseImage] = useState(null);
  const [coursePdf, setCoursePdf] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [editingFileName, setEditingFileName] = useState(null);
  const [newFileName, setNewFileName] = useState("");
  const [addCourse, { isLoading }] = useAddCourseMutation();

  console.log(categories, "category");

  useEffect(() => {
    if (isLessonsModalOpen && lessons.length === 0) {
      addLesson();
    }
  }, [isLessonsModalOpen]);

  // File validation functions
  const validateImageFile = (file) => {
    const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const isValidType = validImageTypes.includes(file.type);
    const isValidSize = file.size / 1024 / 1024 < 5; // 5MB limit

    if (!isValidType) {
      message.error('Please upload a valid image file (JPEG, JPG, PNG, GIF, or WebP)');
      return false;
    }
    if (!isValidSize) {
      message.error('Image file size must be smaller than 5MB');
      return false;
    }
    return true;
  };

  const validatePdfFile = (file, maxSizeMB = 10) => {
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

  const validateVideoFile = (file) => {
    const validVideoTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/webm', 'video/mkv'];
    const isValidType = validVideoTypes.includes(file.type);
    const isValidSize = file.size / 1024 / 1024 < 100; // 100MB limit for videos

    if (!isValidType) {
      message.error('Please upload a valid video file (MP4, AVI, MOV, WMV, FLV, WebM, MKV)');
      return false;
    }
    if (!isValidSize) {
      message.error('Video file size must be smaller than 100MB');
      return false;
    }
    return true;
  };

  // File upload handlers
  const handleImageUpload = ({ file, fileList }) => {
    if (file.status === 'removed') {
      setCourseImage(null);
      console.log("Course image removed");
      return;
    }

    if (validateImageFile(file)) {
      setCourseImage(file);
      console.log("Course image set:", file);
    }
  };

  const handleCoursePdfUpload = ({ file, fileList }) => {
    if (file.status === 'removed') {
      setCoursePdf(null);
      console.log("Course PDF removed");
      return;
    }

    if (validatePdfFile(file, 10)) {
      setCoursePdf(file);
      console.log("Course PDF set:", file);
    }
  };

  const addLesson = () => {
    const newLesson = {
      id: lessons.length + 1,
      title: "",
      videos: [], // Changed to array for multiple videos
      duration: "",
      description: "",
      attachments: [], // Already array for multiple PDFs
    };
    setLessons([...lessons, newLesson]);
    console.log("Lesson added:", newLesson);
  };

  const removeLesson = (indexToRemove) => {
    if (lessons.length <= 1) {
      message.warning("At least one lesson is required");
      return;
    }

    const updatedLessons = lessons.filter((_, index) => index !== indexToRemove);
    // Re-assign IDs to maintain sequential order
    const reorderedLessons = updatedLessons.map((lesson, index) => ({
      ...lesson,
      id: index + 1
    }));

    setLessons(reorderedLessons);
    message.success("Lesson removed successfully");
    console.log("Lesson removed, updated lessons:", reorderedLessons);
  };

  const handleLessonChange = (index, field, value) => {
    const updatedLessons = [...lessons];
    updatedLessons[index][field] = value;
    setLessons(updatedLessons);
    console.log(`Updated lesson ${index}, field ${field}:`, value);
  };

  // Handle multiple video uploads
  const handleVideoUpload = (index, { file, fileList }) => {
    console.log('Video Upload - File:', file, 'FileList:', fileList);

    if (file.status === 'removed') {
      const currentVideos = lessons[index].videos || [];
      const updatedVideos = currentVideos.filter(video => video.uid !== file.uid);
      handleLessonChange(index, "videos", updatedVideos);
      console.log(`Video removed from lesson ${index}`);
      return;
    }

<<<<<<< HEAD
    if (validateVideoFile(file)) {
      const currentVideos = lessons[index].videos || [];
      const existingVideoIndex = currentVideos.findIndex(video => video.uid === file.uid);

      if (existingVideoIndex === -1) {
        const updatedVideos = [...currentVideos, file];
        handleLessonChange(index, "videos", updatedVideos);
        console.log(`Video uploaded for lesson ${index}:`, file);
=======
    // Only process files that are being uploaded (not already done)
    if (file.status === 'uploading' || !file.status) {
      if (validateVideoFile(file)) {
        const currentVideos = lessons[index].videos || [];

        // Check if file already exists by uid
        const existingVideoIndex = currentVideos.findIndex(video => video.uid === file.uid);

        // Only add if it doesn't already exist
        if (existingVideoIndex === -1) {
          const updatedVideos = [...currentVideos, file];
          handleLessonChange(index, "videos", updatedVideos);
          console.log(`Video uploaded for lesson ${index}:`, file.name);
        }
>>>>>>> dc995a0b82ceafea4caa938082130827742d803e
      }
    }
  };

  // Handle multiple PDF uploads (unchanged)
  const handlePdfUpload = (index, { file, fileList }) => {
    console.log('PDF Upload - File:', file, 'FileList:', fileList);

    if (file.status === 'removed') {
      const currentAttachments = lessons[index].attachments || [];
      const updatedAttachments = currentAttachments.filter(attachment =>
        attachment.uid !== file.uid
      );
      handleLessonChange(index, "attachments", updatedAttachments);
      console.log(`PDF attachment removed from lesson ${index}:`, file);
      return;
    }

    // Only process files that are being uploaded (not already done)
    if (file.status === 'uploading' || !file.status) {
      if (validatePdfFile(file, 5)) {
        const currentAttachments = lessons[index].attachments || [];

        // Check if file already exists by uid
        const existingFileIndex = currentAttachments.findIndex(attachment =>
          attachment.uid === file.uid
        );

        // Only add if it doesn't already exist
        if (existingFileIndex === -1) {
          const updatedAttachments = [...currentAttachments, file];
          handleLessonChange(index, "attachments", updatedAttachments);
          console.log(`PDF uploaded for lesson ${index}:`, file.name);
        }
      }
    }
  };


  // Remove individual video
  const removeVideo = (lessonIndex, videoUid) => {
    const currentVideos = lessons[lessonIndex].videos || [];
    const updatedVideos = currentVideos.filter(video => video.uid !== videoUid);
    handleLessonChange(lessonIndex, "videos", updatedVideos);
    message.success("Video removed successfully");
  };

  // Remove individual attachment
  const removeAttachment = (lessonIndex, attachmentUid) => {
    const currentAttachments = lessons[lessonIndex].attachments || [];
    const updatedAttachments = currentAttachments.filter(attachment => attachment.uid !== attachmentUid);
    handleLessonChange(lessonIndex, "attachments", updatedAttachments);
    message.success("Attachment removed successfully");
  };

  // Edit file name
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

  const resetForm = () => {
    form.resetFields();
    setLessons([]);
    setCourseImage(null);
    setCoursePdf(null);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      console.log("Form values:", values);

      if (!courseImage) {
        message.error("Please upload a course image");
        return;
      }

      if (!coursePdf) {
        message.error('Please upload a course PDF');
        return;
      }

      if (lessons.length === 0) {
        message.error("Please add at least one lesson");
        return;
      }

      if (lessons.some((l) => !l.videos || l.videos.length === 0)) {
        message.error("Each lesson must have at least one video");
        return;
      }

      console.log("Preparing form data for submission");
      const formData = new FormData();

      // Basic course information
      formData.append("course_title", values.name);
      formData.append("course_description", values.description);
      formData.append("category", values.category);
      formData.append("price", values.price);
      formData.append("course_duration", values.duration);
      formData.append("course_image", courseImage);
      formData.append("course_pdf", coursePdf);

      // Prepare lessons data (similar to editCourse format)
      const lessonsData = lessons.map((lesson, index) => ({
        title: lesson.title || `Lesson ${index + 1}`,
        duration: lesson.duration || "0",
        description: lesson.description || "",
        video_url: [], // Will be populated by uploaded files
        attachments: lesson.attachments || []
      }));

      // Send lessons data as JSON string
      formData.append("lessons", JSON.stringify(lessonsData));

      // Handle multiple videos with proper naming convention
      lessons.forEach((lesson, lessonIndex) => {
        if (lesson.videos && lesson.videos.length > 0) {
          lesson.videos.forEach((video, videoIndex) => {
            // Create a new File object with the expected naming convention
            let videoFile;
            if (video.originFileObj) {
              videoFile = new File(
                [video.originFileObj],
                `lesson_${lessonIndex}_video_${videoIndex}_${video.originFileObj.name}`,
                { type: video.originFileObj.type }
              );
            } else {
              videoFile = new File(
                [video],
                `lesson_${lessonIndex}_video_${videoIndex}_${video.name}`,
                { type: video.type }
              );
            }
            formData.append("lesson_videos", videoFile);
          });
        }
      });

      // Handle multiple attachments/PDFs with proper naming convention
      lessons.forEach((lesson, lessonIndex) => {
        if (lesson.attachments && lesson.attachments.length > 0) {
          lesson.attachments.forEach((attachment, attachmentIndex) => {
            let pdfFile;
            if (attachment.originFileObj) {
              pdfFile = new File(
                [attachment.originFileObj],
                `lesson_${lessonIndex}_pdf_${attachmentIndex}_${attachment.originFileObj.name}`,
                { type: attachment.originFileObj.type }
              );
            } else {
              pdfFile = new File(
                [attachment],
                `lesson_${lessonIndex}_pdf_${attachmentIndex}_${attachment.name}`,
                { type: attachment.type }
              );
            }
            formData.append("lesson_pdfs", pdfFile);
          });
        }
      });

      // Debug logging
      console.log("=== FormData Contents ===");
      for (let [key, value] of formData.entries()) {
        if (value instanceof File) {
          console.log(`${key}: File - ${value.name}, Size: ${value.size}`);
        } else {
          console.log(`${key}: ${value}`);
        }
      }

      console.log("Lessons data being sent:", lessonsData);

      console.log("Submitting course data to API");
      const response = await addCourse(formData).unwrap();
      console.log("API response:", response);

      message.success("Course created successfully!");
      resetForm();

      if (onCourseCreated) {
        onCourseCreated();
      } else {
        onCloseLessons();
      }
    } catch (error) {
      console.error("Error creating course:", error);
      message.error(error?.data?.message || "Failed to create course");
    }
  };

  return (
    <>
      {/* Course Details Modal */}
      <Modal
        title="Course Details"
        open={isCourseModalOpen}
        onCancel={onCloseCourse}
        footer={[
          <Button key="cancel" onClick={onCloseCourse}>
            Cancel
          </Button>,
          <Button
            key="next"
            type="primary"
            onClick={() => {
              form
                .validateFields()
                .then(() => {
                  if (!courseImage) {
                    message.error("Please upload a course image");
                    return;
                  }
                  if (!coursePdf) {
                    message.error("Please upload a course PDF");
                    return;
                  }
                  onNext();
                })
                .catch((error) => {
                  console.log("Validation failed:", error);
                });
            }}
            style={{
              backgroundColor: "#006d75",
              borderColor: "#006d75",
            }}
          >
            Next
          </Button>,
        ]}
      >
        <Form layout="vertical" form={form}>
          <Form.Item
            label="Course Name"
            name="name"
            rules={[
              { required: true, message: "Please enter course name" },
              { max: 60, message: "Course name must be less than 60 characters" }
            ]}
          >
            <Input placeholder="Enter course name" />
          </Form.Item>

          <Form.Item
            label="Description"
            name="description"
            rules={[
              { required: true, message: "Please enter description" },
              { max: 300, message: "Description must be less than 300 characters" }
            ]}
          >
            <Input.TextArea placeholder="Enter course description" />
          </Form.Item>
          <Form.Item
            label="Type"
            name="type"
            rules={[{ required: true, message: "Please select a type" }]}
          >
            <Select placeholder="Select type">
              <Select.Option value="course">Course</Select.Option>
              <Select.Option value="workshop">Workshop</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            label="Category"
            name="category"
            rules={[{ required: true, message: "Please select a category" }]}
          >
            <Select placeholder="Select category">
              {categories?.map((cat) => (
                <Option key={cat._id} value={cat._id}>
                  {cat.name}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            label="Price"
            name="price"
            rules={[
              { required: true, message: "Please enter price" },
              {
                validator: (_, value) => {
                  if (value && parseFloat(value) > 0) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Price must be greater than 0'));
                }
              }
            ]}
          >
            <Input
              type="number"
              min="1"
              step="1"
              placeholder="Enter price"
            />
          </Form.Item>

          <Form.Item
            label="Duration (in minutes)"
            name="duration"
            rules={[
              { required: true, message: "Please enter duration" },
              {
                validator: (_, value) => {
                  if (value && parseFloat(value) > 0) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Duration must be greater than 0'));
                }
              }
            ]}
          >
            <Input
              type="number"
              min="1"
              step="1"
              placeholder="Enter course duration"
            />
          </Form.Item>
          <Form.Item
            label="Upload Course Image"
            required
            tooltip="Course image is required"
          >
            <Upload
              accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
              beforeUpload={() => false}
              onChange={handleImageUpload}
              maxCount={1}
              fileList={
                courseImage
                  ? [{
                    uid: "image-1",
                    name: courseImage.name,
                    status: "done",
                    url: courseImage.url || URL.createObjectURL(courseImage)
                  }]
                  : []
              }
            >
              <Button icon={<UploadOutlined />}>Upload Image</Button>
            </Upload>
          </Form.Item>
          <Form.Item
            label="Upload Course PDF"
            required
            tooltip="Course PDF is required"
          >
            <Upload
              accept=".pdf,application/pdf"
              beforeUpload={() => false}
              onChange={handleCoursePdfUpload}
              maxCount={1}
              fileList={
                coursePdf
                  ? [{
                    uid: "pdf-1",
                    name: coursePdf.name,
                    status: "done",
                    url: coursePdf.url || URL.createObjectURL(coursePdf)
                  }]
                  : []
              }
            >
              <Button icon={<UploadOutlined />}>Upload PDF</Button>
            </Upload>
          </Form.Item>
        </Form>
      </Modal>

      {/* Lessons Modal */}
      <Modal
        title="Manage Lessons"
        open={isLessonsModalOpen}
        onCancel={onCloseLessons}
        footer={[
          <Button key="back" onClick={onCloseLessons}>
            Cancel
          </Button>,
          <Button
            key="save"
            type="primary"
            onClick={handleSubmit}
            loading={isLoading}
            style={{
              backgroundColor: "#006d75",
              borderColor: "#006d75",
            }}
          >
            Create Course
          </Button>,
        ]}
        width={900}
      >
        <div
          style={{
            maxHeight: "500px",
            overflowY: "auto",
            paddingRight: "10px",
            paddingBottom: "10px",
          }}
        >
          {lessons.length === 0 ? (
            <div style={{ textAlign: "center", margin: "20px 0" }}>
              No lessons added yet. Click "Add Lesson" below to start.
            </div>
          ) : (
            <Steps direction="vertical" current={lessons.length}>
              {lessons.map((lesson, index) => (
                <Step
                  key={lesson.id}
                  title={
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                      <span>{`Lesson ${index + 1}`}</span>
                      {lessons.length > 1 && (
                        <Button
                          type="text"
                          danger
                          size="small"
                          icon={<DeleteOutlined />}
                          style={{
                            marginLeft: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minWidth: '24px',
                            height: '24px'
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            removeLesson(index);
                          }}
                        />
                      )}
                    </div>
                  }
                  description={
                    <>
                      <Divider />
                      <Form layout="vertical">
                        <Form.Item
                          label="Lesson Title"
                          name={["lessons", index, "title"]}
                          rules={[
                            { required: true, message: "Please enter lesson title" },
                            { max: 60, message: "Lesson title must be less than 60 characters" }
                          ]}
                        >
                          <Input
                            placeholder="Enter lesson title"
                            value={lesson.title}
                            onChange={(e) =>
                              handleLessonChange(index, "title", e.target.value)
                            }
                            showCount
                            maxLength={60}
                          />
                        </Form.Item>

                        <Form.Item label="Duration (in minutes)">
                          <Input
                            type="number"
                            placeholder="Enter lesson duration"
                            value={lesson.duration}
                            onChange={(e) =>
                              handleLessonChange(
                                index,
                                "duration",
                                e.target.value
                              )
                            }
                          />
                        </Form.Item>

                        <Form.Item
                          label="Upload Videos"
                          required
                          tooltip="At least one video is required"
                        >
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
                          {lesson.videos && lesson.videos.length > 0 && (
                            <div style={{ marginTop: '16px' }}>
                              <h4>Uploaded Videos:</h4>
                              <List
                                size="small"
                                dataSource={lesson.videos}
                                renderItem={(video, videoIndex) => (
                                  <List.Item>
                                    <Card size="small" style={{ width: '100%' }}>
                                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <div style={{ display: 'flex', alignItems: 'center' }}>
                                          <PlayCircleOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                                          {editingFileName === `video-${index}-${videoIndex}` ? (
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
                                                onClick={() => saveFileName(index, video.uid, 'video')}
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
                                            <span>{video.displayName || video.name}</span>
                                          )}
                                        </div>
                                        <Space>
                                          <Tooltip title="Edit name">
                                            <Button
                                              size="small"
                                              icon={<EditOutlined />}
                                              onClick={() => startEditFileName(`video-${index}-${videoIndex}`, video.displayName || video.name)}
                                            />
                                          </Tooltip>
                                          <Tooltip title="Remove video">
                                            <Button
                                              size="small"
                                              danger
                                              icon={<DeleteOutlined />}
                                              onClick={() => removeVideo(index, video.uid)}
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

                        <Form.Item
                          label="Lesson Attachments (PDF)"
                          tooltip="PDF files only, max 5MB each"
                        >
                          <Upload
                            accept=".pdf,application/pdf"
                            beforeUpload={() => false}
                            onChange={(info) => handlePdfUpload(index, info)}
                            multiple={true}
                            fileList={lesson.attachments?.map((file, fileIndex) => ({
                              uid: file.uid || `attachment-${index}-${fileIndex}`,
                              name: file.displayName || file.name,
                              status: "done",
                            })) || []}
                          >
                            <Button icon={<UploadOutlined />}>
                              Upload PDF
                            </Button>
                          </Upload>

                          {/* Display uploaded PDFs */}
                          {lesson.attachments && lesson.attachments.length > 0 && (
                            <div style={{ marginTop: '16px' }}>
                              <h4>Uploaded Attachments:</h4>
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

                        <Form.Item
                          label="Lesson Description"
                          name={["lessons", index, "description"]}
                          rules={[
                            { required: true, message: "Please enter lesson description" },
                            { max: 300, message: "Description must be less than 300 characters" }
                          ]}
                        >
                          <Input.TextArea
                            placeholder="Enter lesson description"
                            value={lesson.description}
                            onChange={(e) =>
                              handleLessonChange(
                                index,
                                "description",
                                e.target.value
                              )
                            }
                            showCount
                            maxLength={300}
                            rows={4}
                          />
                        </Form.Item>
                      </Form>
                    </>
                  }
                />
              ))}
            </Steps>
          )}
        </div>

        <Button
          type="dashed"
          icon={<PlusOutlined />}
          onClick={addLesson}
          style={{ width: "100%", marginTop: 10 }}
        >
          Add Lesson
        </Button>
      </Modal>
    </>
  );
};

export default CourseModal;