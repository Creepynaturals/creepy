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
  Popconfirm
} from "antd";
import {
  PlusOutlined,
  UploadOutlined,
  DeleteOutlined,
  EditOutlined,
  PlayCircleOutlined,
  FilePdfOutlined,
  PaperClipOutlined
} from "@ant-design/icons";
import {
  useUpdateCourseMutation,
  useDeleteLessonMutation,
  useDeleteVideoFromLessonMutation,
  useDeleteAttachmentFromLessonMutation,
  useDeleteCoursePdfMutation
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
  const [editingFileName, setEditingFileName] = useState(null);
  const [newFileName, setNewFileName] = useState("");
  const [updateCourse, { isLoading }] = useUpdateCourseMutation();
  const [deleteLesson] = useDeleteLessonMutation();
  const [deleteVideo] = useDeleteVideoFromLessonMutation();
  const [deleteAttachment] = useDeleteAttachmentFromLessonMutation();
  const [deletePdf] = useDeleteCoursePdfMutation();

  // File validation functions
  const validateVideoFile = (file) => {
    const validVideoTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/webm', 'video/mkv'];
    const isValidType = validVideoTypes.includes(file.type);

    if (!isValidType) {
      message.error('Please upload a valid video file (MP4, AVI, MOV, WMV, FLV, WebM, MKV)');
      return false;
    }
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

  console.log(courseData, 'data')

  useEffect(() => {
    if (courseData) {
      form.setFieldsValue({
        course_title: courseData.course_title?.replace(/"/g, ""),
        course_description: courseData.course_description,
        price: courseData.price,
        duration: courseData.course_duration,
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
        courseData.course_pdf, 'pdf'
        const formattedPdfs = courseData.course_pdf.map((pdfUrl, index) => ({
          uid: `pdf-${index}`,
          name: typeof pdfUrl === "string" ? pdfUrl.split("/").pop() : `file-${index}.pdf`,
          status: "done",
          url: pdfUrl,
        }));
        setCoursePdf(formattedPdfs);
      }

      // Initialize lessons with proper video and attachment arrays
      const initializedLessons = (courseData.lessons || []).map((lesson, index) => ({
        ...lesson,
        videos: (lesson.video_url || []).map((url, i) => ({
          uid: `existing-video-${index}-${i}`,
          name: typeof url === "string" ? url.split("/").pop() : "video.mp4",
          status: "done",
          url: url,
          isExisting: true
        })),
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

      if (!lessons || lessons.length === 0) {
        message.error("Please add at least one lesson");
        return;
      }

      const formData = new FormData();
      formData.append("course_title", values.course_title);
      formData.append("course_description", values.course_description);
      formData.append("price", values.price);
      formData.append("category", values.category);
      formData.append("duration", values.duration);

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
            // Handle new video files
            if (video.originFileObj) {
              formData.append("lesson_videos", video.originFileObj, `lesson_${index}_${video.originFileObj.name}`);
            } else if (video instanceof File) {
              formData.append("lesson_videos", video, `lesson_${index}_${video.name}`);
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
            } else if (attachment.pdf_url && attachment.isExisting) {
              formData.append(
                `lessons[${index}][attachments][${pdfIndex}][pdf_url]`,
                attachment.pdf_url
              );
            }

            // Add PDF display name
            if (attachment.displayName || attachment.name) {
              formData.append(
                `lesson_pdf_names[${index}][${pdfIndex}]`,
                attachment.displayName || attachment.name
              );
            }
          });
        }

      });

      const response = await updateCourse({
        courseId: courseData._id,
        formData,
      }).unwrap();
      console.log(response, 'resp')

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

  const handleDeleteCoursePdf = async (courseId, pdfUrl) => {
    try {
      await deletePdf({ courseId, pdfUrl }).unwrap();
      message.success("Course PDF deleted successfully");
      setCoursePdf(prev => prev.filter(file => file.url !== pdfUrl));
    } catch (err) {
      console.error(err);
      message.error("Failed to delete PDF");
    }
  };


  const handleDeleteLesson = async (lessonId, courseId) => {
    Modal.confirm({
      title: "Are you sure you want to delete this lesson?",
      content: "This action cannot be undone.",
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "Cancel",
      async onOk() {
        try {
          await deleteLesson({ lessonId, courseId }).unwrap();
          message.success("Lesson deleted successfully");
          setLessons(prev => prev.filter((lesson) => lesson._id.toString() !== lessonId));
          onCourseUpdated();
        } catch (error) {
          message.error("Failed to delete lesson");
        }
      },
    });
  };

  const handleImageChange = (info) => {
    if (info.file.status === "removed") {
      setCourseImage([]);
      return;
    }
    setCourseImage(info.fileList.map((file) => file.originFileObj || file));
  };

  const handlePdfChange = (info) => {
    if (info.file.status === "removed") {
      setCoursePdf([]);
      return;
    }

    const file = info.fileList[0];
    if (file) {
      if (file.type !== "application/pdf") {
        message.error("Only PDF files are allowed");
        return;
      }

      if (file.size > 20 * 1024 * 1024) {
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

  const handleVideoUpload = (index, { file, fileList }) => {
    if (file.status === 'removed') {
      const currentVideos = lessons[index].videos || [];
      const updatedVideos = currentVideos.filter(video => video.uid !== file.uid);
      handleLessonChange(index, "videos", updatedVideos);
      return;
    }

    if (file.status === 'uploading') {
      // Add temporary file while uploading
      const tempFile = {
        uid: file.uid,
        name: file.name,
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
          status: 'done',
          originFileObj: file
        };
        handleLessonChange(index, "videos", [...currentVideos, updatedFile]);
      } else {
        // Update existing file
        const updatedVideos = [...currentVideos];
        updatedVideos[existingIndex] = {
          ...updatedVideos[existingIndex],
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
        status: 'done',
        originFileObj: file,
      };

      const updatedAttachments = [...currentAttachments, newAttachment];

      handleLessonChange(index, "attachments", updatedAttachments);
    }
  };

  const removeVideo = async (lessonIndex, videoIdentifier, lessonId) => {
    try {
      console.log('Removing video:', { lessonIndex, videoIdentifier, lessonId });

      const originalLessons = [...lessons];

      const updatedLessons = [...lessons];
      const originalVideos = updatedLessons[lessonIndex].videos;

      updatedLessons[lessonIndex].videos = originalVideos.filter(
        video => (video.uid || video.url) !== videoIdentifier
      );

      console.log('Original videos:', originalVideos.length);
      console.log('Updated videos:', updatedLessons[lessonIndex].videos.length);

      setLessons(updatedLessons);

      const videoToDelete = originalVideos.find(v => (v.uid || v.url) === videoIdentifier);
      console.log(videoToDelete.url, 'DELETE')

      if (videoToDelete?.isExisting) {
        console.log(videoToDelete.url, 'DELETE')

        await deleteVideo({
          courseId: courseData._id,
          lessonId,
          videoUrl: videoToDelete.url
        }).unwrap();
      }

      message.success("Video removed successfully");
    } catch (error) {
      console.error("Failed to delete video:", error);
      setLessons(originalLessons);
      message.error("Failed to remove video");
    }
  };

  const removeAttachment = async (lessonIndex, attachmentUid) => {
    const originalLessons = [...lessons];

    try {
      console.log('Removing attachment:', { lessonIndex, attachmentUid });

      const updatedLessons = [...lessons];
      const originalAttachments = updatedLessons[lessonIndex].attachments;

      updatedLessons[lessonIndex].attachments = originalAttachments.filter(
        attachment => attachment.uid !== attachmentUid
      );

      console.log('Attachments before removal:', originalAttachments.length);
      console.log('Attachments after removal:', updatedLessons[lessonIndex].attachments.length);

      setLessons(updatedLessons);

      const attachmentToDelete = originalAttachments.find(att => att.uid === attachmentUid);

      if (attachmentToDelete && attachmentToDelete.isExisting) {
        console.log('Calling API to delete attachment:', attachmentToDelete);

        const attachmentUrl = attachmentToDelete.pdf_url ||
          attachmentToDelete.url ||
          attachmentToDelete.response?.url;

        if (!attachmentUrl) {
          throw new Error('Attachment URL not found');
        }

        await deleteAttachment({
          courseId: courseData._id,
          lessonId: lessons[lessonIndex]._id,
          attachmentUrl: attachmentUrl
        }).unwrap();
      }

      message.success("Attachment removed successfully");
    } catch (error) {
      console.error("Failed to delete attachment:", error);
      setLessons(originalLessons);
      message.error("Failed to remove attachment");
    }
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

  console.log(coursePdf, 'PDF')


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

              <Form.Item
                name="duration"
                label="Duration (minutes)"
                rules={[{ required: true, message: "Please enter course duration" }]}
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

              <Form.Item label="Course PDFs" name="course_pdf">
                <>
                  {/* Upload Button */}
                  <Upload
                    multiple
                    beforeUpload={() => false}
                    onChange={handlePdfChange}
                    fileList={coursePdf}
                    accept=".pdf"
                    showUploadList={false} // hide default list
                  >
                    <Button icon={<UploadOutlined />}>Upload PDFs</Button>
                  </Upload>

                  {/* Manually render uploaded PDFs like lessons.videos */}
                  {coursePdf && coursePdf.length > 0 && (
                    <div style={{ marginTop: '16px' }}>
                      <h4>Uploaded PDFs:</h4>
                      <List
                        size="small"
                        dataSource={coursePdf}
                        renderItem={(pdf, index) => (
                          <List.Item key={pdf.uid || pdf.url || index}>
                            <Card size="small" style={{ width: '100%' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                  <PaperClipOutlined style={{ marginRight: '8px', color: '#fa8c16' }} />
                                  <a href={pdf.url} target="_blank" rel="noopener noreferrer">
                                    {pdf.name || pdf.url?.split('/').pop()}
                                  </a>
                                </div>
                                <Space>
                                  <Tooltip title="Remove PDF">
                                    <Button
                                      size="small"
                                      danger
                                      icon={<DeleteOutlined />}
                                      onClick={() => handleDeleteCoursePdf(courseData._id, pdf.url)}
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
                </>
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
                          onClick={() => handleDeleteLesson(lesson._id, courseData._id)}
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
                                <List.Item key={video.uid || video.url || videoIndex}>
                                  <Card size="small" style={{ width: '100%' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                      <div style={{ display: 'flex', alignItems: 'center' }}>
                                        <PlayCircleOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                                        <span>{video.displayName || video.name}</span>
                                      </div>
                                      <Space>
                                        <Tooltip title="Remove video">
                                          <Button
                                            size="small"
                                            danger
                                            icon={<DeleteOutlined />}
                                            onClick={() =>
                                              removeVideo(index, video.uid || video.url, lesson._id)
                                            }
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

                      <Form.Item label="PDF Attachment (Single file only)">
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
    </Modal >
  );
};

export default EditCourseModal;