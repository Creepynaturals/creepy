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
  Collapse,
  Typography,
  InputNumber,
  Spin
} from "antd";
import { PlusOutlined, UploadOutlined, DeleteOutlined, PlayCircleOutlined, EditOutlined, FilePdfOutlined } from "@ant-design/icons";
import { useAddCourseMutation } from "../../../../frontend/src/Slices/AdminApi";

const { Option } = Select;
const { Step } = Steps;
const { Panel } = Collapse;
const { TextArea } = Input;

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
  const [courseImage, setCourseImage] = useState([]);
  const [coursePdf, setCoursePdf] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [addCourse, { isLoading }] = useAddCourseMutation();
  const [editingFileName, setEditingFileName] = useState(null);
  const [newFileName, setNewFileName] = useState("");

  useEffect(() => {
    if (isLessonsModalOpen && lessons.length === 0) {
      handleAddLesson();
    }
  }, [isLessonsModalOpen]);

  // Function to truncate long file names while preserving extension
  const truncateFileName = (fileName, maxLength = 20) => {
    if (!fileName) return '';
    if (fileName.length <= maxLength) return fileName;

    const extensionIndex = fileName.lastIndexOf('.');
    if (extensionIndex === -1) {
      return `${fileName.substring(0, maxLength)}...`;
    }

    const name = fileName.substring(0, extensionIndex);
    const extension = fileName.substring(extensionIndex);
    const truncatedName = `${name.substring(0, maxLength - extension.length - 3)}...`;

    return `${truncatedName}${extension}`;
  };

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

    if (!isValidType) {
      message.error('Please upload a valid video file (MP4, AVI, MOV, WMV, FLV, WebM, MKV)');
      return false;
    }
    return true;
  };

  const handleImageChange = (info) => {
    if (info.file.status === "removed") {
      setCourseImage([]);
      return;
    }

    if (validateImageFile(info.file)) {
      setCourseImage(info.fileList.map((file) => file.originFileObj || file));
    }
  };

  const handlePdfChange = (info) => {
    if (info.file.status === "removed") {
      // Filter out the removed file instead of clearing all
      const updatedFileList = info.fileList.filter(file => file.uid !== info.file.uid);
      setCoursePdf(updatedFileList);
      return;
    }

    // Validate each file in the list
    const validFiles = info.fileList.filter(file => {
      if (file.status === 'removed') return false;
      return validatePdfFile(file, 10); // Assuming 10MB limit
    });

    setCoursePdf(validFiles);
  };

  const handleAddLesson = () => {
    setLessons([
      ...lessons,
      {
        id: Date.now().toString(),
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

  const handleVideoUpload = (index, { file, fileList }) => {
    if (file.status === 'removed') {
      const currentVideos = lessons[index].videos || [];
      const updatedVideos = currentVideos.filter(video => video.uid !== file.uid);
      handleLessonChange(index, "videos", updatedVideos);
      return;
    }

    if (file.status === 'uploading') {
      const tempFile = {
        uid: file.uid,
        name: file.name,
        displayName: truncateFileName(file.name), // Add truncated display name
        status: 'uploading',
        originFileObj: file
      };

      const currentVideos = lessons[index].videos || [];
      const existingIndex = currentVideos.findIndex(v => v.uid === file.uid);

      if (existingIndex === -1) {
        handleLessonChange(index, "videos", [...currentVideos, tempFile]);
      }
      return;
    }

    if (validateVideoFile(file)) {
      const currentVideos = lessons[index].videos || [];
      const existingIndex = currentVideos.findIndex(v => v.uid === file.uid);

      if (existingIndex === -1) {
        const updatedFile = {
          uid: file.uid,
          name: file.name,
          displayName: truncateFileName(file.name), // Add truncated display name
          status: 'done',
          originFileObj: file
        };
        handleLessonChange(index, "videos", [...currentVideos, updatedFile]);
      } else {
        const updatedVideos = [...currentVideos];
        updatedVideos[existingIndex] = {
          ...updatedVideos[existingIndex],
          name: file.name,
          displayName: truncateFileName(file.name), // Add truncated display name
          status: 'done',
          originFileObj: file
        };
        handleLessonChange(index, "videos", updatedVideos);
      }
    }
  };

  const handlePdfUpload = (index, { file, fileList }) => {
    if (file.status === 'removed') {
      // Filter out the removed file by uid
      const updatedList = lessons[index].attachments?.filter(
        (f) => f.uid !== file.uid
      ) || [];

      handleLessonChange(index, "attachments", updatedList);
      return;
    }

    if (validatePdfFile(file, 20)) {
      const currentAttachments = lessons[index].attachments || [];

      // Check if adding exceeds limit
      if (currentAttachments.length >= 5) {
        message.error("Maximum 5 PDFs are allowed per lesson");
        return;
      }

      const newAttachment = {
        uid: file.uid,
        name: file.name,
        displayName: truncateFileName(file.name), // Add truncated display name
        status: 'done',
        originFileObj: file,
      };

      const updatedAttachments = [...currentAttachments, newAttachment];

      handleLessonChange(index, "attachments", updatedAttachments);
    }
  };


  const removeVideo = (lessonIndex, videoUid) => {
    const updatedLessons = [...lessons];
    updatedLessons[lessonIndex].videos = updatedLessons[lessonIndex].videos.filter(
      video => video.uid !== videoUid
    );
    setLessons(updatedLessons);
    message.success("Video removed successfully");
  };

  const removeAttachment = (lessonIndex, attachmentUid) => {
    const updatedLessons = [...lessons];
    updatedLessons[lessonIndex].attachments = updatedLessons[lessonIndex].attachments.filter(
      attachment => attachment.uid !== attachmentUid
    );
    setLessons(updatedLessons);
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

  const resetForm = () => {
    form.resetFields();
    setLessons([]);
    setCourseImage([]);
    setCoursePdf([]);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();




      if (!values.name?.trim()) {
        return message.error("Course title is required.");
      }

      if (!values.description?.trim()) {
        return message.error("Course description is required.");
      }

      if (!values.category) {
        return message.error("Course category is required.");
      }

      if (values.price === undefined || values.price === null || values.price < 1) {
        return message.error("Please enter a valid course price (minimum ₹1).");
      }

      if (values.duration === undefined || values.duration === null || values.duration < 1) {
        return message.error("Please enter course duration (minimum 1 minute).");
      }

      if (!courseImage || courseImage.length === 0) {
        return message.error("Please upload a course image.");
      }

      if (!coursePdf || coursePdf.length === 0) {
        return message.error("Please upload at least one course PDF.");
      }

      if (!lessons || lessons.length === 0) {
        return message.error("Please add at least one lesson.");
      }

      for (let i = 0; i < lessons.length; i++) {
        const lesson = lessons[i];
        console.log(lesson, 'lesson')

        if (!lesson.title?.trim()) {
          return message.error(`Lesson ${i + 1} must have a title.`);
        }
        if (!lesson.description?.trim()) {
          return message.error(`Lesson ${i + 1} must have a description.`);
        }
        if (!lesson.duration || lesson.duration < 1) {
          return message.error(`Lesson ${i + 1} must have a duration.`);
        }
        if (!lesson.videos || lesson.videos.length === 0) {
          return message.error(`Lesson ${i + 1} must have at least one video.`);
        }


        if (!lesson.attachments || lesson.attachments.length === 0) {
          return message.error(`Lesson ${i + 1} must have at least one pdf.`);
        }

        for (let j = 0; j < lesson.attachments.length; j++) {
          const pdf = lesson.attachments[j];
          const file = pdf.originFileObj || pdf;

          if (!file.name.endsWith(".pdf" || "application/pd")) {
            return message.error(`Attachment ${j + 1} in Lesson ${i + 1} must be a PDF.`);
          }

        }

      }

      const formData = new FormData();
      formData.append("course_title", values.name);
      formData.append("course_description", values.description);
      formData.append("category", values.category);
      formData.append("price", values.price);
      formData.append("course_duration", values.duration);

      if (courseImage && courseImage.length > 0) {
        formData.append("course_image", courseImage[0].originFileObj || courseImage[0]);
      }

      if (coursePdf && coursePdf.length > 0) {
        coursePdf.forEach((pdf, index) => {
          const fileObj = pdf.originFileObj || pdf;
          formData.append("course_pdfs", fileObj); // Changed from course_pdf to course_pdfs

          // Optionally add PDF names/descriptions for identification
          formData.append(`course_pdf_names[${index}]`, pdf.name || `Course PDF ${index + 1}`);
        });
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

        // Handle videos for this specific lesson
        if (lesson.videos && lesson.videos.length > 0) {
          lesson.videos.forEach((video, videoIndex) => {
            if (video.originFileObj) {
              formData.append("lesson_videos", video.originFileObj, `lesson_${index}_${video.originFileObj.name}`);
            } else if (video instanceof File) {
              formData.append("lesson_videos", video, `lesson_${index}_${video.name}`);
            }

            // Add video display names
            if (video.displayName || video.name) {
              formData.append(`lesson_video_names[${index}][${videoIndex}]`, video.displayName || video.name);
            }
          });
        }

        // Handle attachments (PDFs) for this specific lesson
        if (lesson.attachments && lesson.attachments.length > 0) {
          lesson.attachments.forEach((attachment, pdfIndex) => {
            if (attachment.originFileObj) {
              formData.append(
                "lesson_pdfs",
                attachment.originFileObj,
                `lesson_${index}_${attachment.originFileObj.name}`
              );
            } else if (attachment instanceof File) {
              formData.append(
                "lesson_pdfs",
                attachment,
                `lesson_${index}_${attachment.name}`
              );
            }

            // Add display name if needed
            if (attachment.displayName || attachment.name) {
              formData.append(
                `lesson_pdf_names[${index}][${pdfIndex}]`,
                attachment.displayName || attachment.name
              );
            }
          });
        }

      });

      const response = await addCourse(formData).unwrap();
      message.success("Course created successfully!");
      resetForm();
      onCourseCreated();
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
                  if (courseImage.length === 0) {
                    message.error("Please upload a course image");
                    return;
                  }
                  if (coursePdf.length === 0) {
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
            <Input placeholder="Enter course name" maxLength={60} showCount />
          </Form.Item>

          <Form.Item
            label="Description"
            name="description"
            rules={[
              { required: true, message: "Please enter description" },
              { max: 300, message: "Description must be less than 300 characters" }
            ]}
          >
            <Input.TextArea placeholder="Enter course description" maxLength={300} showCount />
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
                type: 'number',
                min: 1,
                message: "Price cannot be negative",
                transform: (value) => Number(value),
              },
            ]}

          >
            <Input type="number" placeholder="Enter price" min={1} />
          </Form.Item>

          <Form.Item
            label="Duration (in minutes)"
            name="duration"
            rules={[
              { required: true, message: "Please enter duration" },
              {
                type: 'number',
                min: 1,
                max: 10000,
                message: "Duration must be between 1 and 10,000 minutes",
                transform: (value) => Number(value),
              },
            ]}
          >
            <Input type="number" placeholder="Enter course duration" min={1} max={10000} />
          </Form.Item>

          <Form.Item
            label="Upload Course Image"
            required
            tooltip="Course image is required"
          >
            <Upload
              accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
              beforeUpload={() => false}
              onChange={handleImageChange}
              maxCount={1}
              fileList={courseImage}
              listType="picture-card"
            >
              {courseImage.length ? null : (
                <div>
                  <PlusOutlined />
                  <div style={{ marginTop: 8 }}>Upload</div>
                </div>
              )}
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
              onChange={handlePdfChange}
              maxCount={5}
              multiple={true}
              fileList={coursePdf}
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
        width={700}
      >
        <Spin spinning={isLoading}>
          <div
            style={{
              maxHeight: "400px",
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
              <Collapse accordion>
                {lessons.map((lesson, index) => (
                  <Panel
                    key={lesson.id}
                    header={lesson.title || `Lesson ${index + 1}`}
                    extra={
                      lessons.length > 1 && (
                        <Button
                          icon={<DeleteOutlined />}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (lessons.length > 1) {
                              const updatedLessons = [...lessons];
                              updatedLessons.splice(index, 1);
                              setLessons(updatedLessons);
                            } else {
                              message.warning("At least one lesson is required");
                            }
                          }}
                          danger
                        />
                      )
                    }
                  >
                    <Form.Item label="Lesson Title">
                      <Input
                        value={lesson.title}
                        onChange={(e) =>
                          handleLessonChange(index, "title", e.target.value)
                        }
                        rows={3}
                        maxLength={500}
                        showCount
                      />

                    </Form.Item>

                    <Form.Item label="Lesson Description">
                      <TextArea
                        value={lesson.description}
                        onChange={(e) =>
                          handleLessonChange(index, "description", e.target.value)
                        }
                        rows={3}
                        maxLength={1500}
                        showCount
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
                        fileList={lesson.videos?.map((video) => ({
                          uid: video.uid,
                          name: video.displayName || video.name,
                          status: video.status || 'done',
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
                              <List.Item key={video.uid}>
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
                                        <span>{video.displayName || truncateFileName(video.name)}</span>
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

                    <Form.Item label="PDF Attachments">
                      <Upload
                        accept=".pdf,application/pdf"
                        beforeUpload={() => false}
                        onChange={(info) => handlePdfUpload(index, info)}
                        multiple
                        maxCount={5}
                        fileList={lesson.attachments?.map((file, i) => ({
                          uid: file.uid || `${index}-${i}`,
                          name: file.displayName || file.name,
                          status: 'done',
                        })) || []}
                      >
                        <Button icon={<UploadOutlined />}>
                          Upload PDF (Max 20MB)
                        </Button>
                      </Upload>

                      {/* Display uploaded PDF */}
                      {lesson.attachments && lesson.attachments.length > 0 && (
                        <div style={{ marginTop: '16px' }}>
                          <h4>Uploaded Attachments:</h4>
                          <List
                            size="small"
                            dataSource={lesson.attachments}
                            renderItem={(attachment, attachmentIndex) => (
                              <List.Item key={attachment.uid}>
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
                                        <span>{attachment.displayName || truncateFileName(attachment.name)}</span>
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
                ))}
              </Collapse>
            )}
          </div>

          <Button
            type="dashed"
            onClick={handleAddLesson}
            icon={<PlusOutlined />}
            style={{ width: "100%", marginTop: 10 }}
          >
            Add Lesson
          </Button>
        </Spin>
      </Modal>
    </>
  );
};

export default CourseModal;