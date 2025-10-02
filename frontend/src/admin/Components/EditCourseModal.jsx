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
  Popconfirm,
  Switch,
  Tag,
  Empty,
  Alert
} from "antd";
import {
  PlusOutlined,
  UploadOutlined,
  DeleteOutlined,
  EditOutlined,
  PlayCircleOutlined,
  FilePdfOutlined,
  PaperClipOutlined,
  InfoCircleOutlined,
  QuestionCircleOutlined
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
const { Title, Text } = Typography;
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
  const [updateCourse, { isLoading }] = useUpdateCourseMutation();
  const [deleteLesson] = useDeleteLessonMutation();
  const [deleteVideo] = useDeleteVideoFromLessonMutation();
  const [deleteAttachment] = useDeleteAttachmentFromLessonMutation();
  const [deletePdf] = useDeleteCoursePdfMutation();
  const [qanda, setQanda] = useState([]);
  const [vttFiles, setVttFiles] = useState({});

  const truncateFileName = (fileName, maxLength = 25) => {
    if (!fileName || fileName.length <= maxLength) return fileName;

    const extension = fileName.substring(fileName.lastIndexOf('.'));
    const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.'));

    if (nameWithoutExt.length <= maxLength - extension.length - 6) {
      return fileName;
    }

    const truncatedName = nameWithoutExt.substring(0, maxLength - extension.length - 6);
    return `${truncatedName}......${extension}`;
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

  const generateTempId = () => {
    return 'temp_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  };

  const addQA = () => {
    const newQA = {
      _id: generateTempId(), // ← Generates something like "temp_k1j2h3l4m1672531200"
      question: '',
      correctAnswer: '',
      options: ["", ""],
      isActive: true,
      order: qanda.length + 1
    };
    setQanda([...qanda, newQA]);
  };

  useEffect(() => {
    if (courseData) {
      form.setFieldsValue({
        course_title: courseData?.course_title?.replace(/"/g, ""),
        course_description: courseData?.course_description,
        price: courseData?.price,
        duration: courseData?.course_duration,
        category: courseData?.category?._id || null,
        course_type: courseData?.type || null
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

      const initializedQandA = (courseData.qanda || []).map((qa) => ({
        ...qa,
        _id: qa._id || Math.random().toString(36).substring(7), // Better unique ID for Ant Design list key
        isActive: qa.isActive !== undefined ? qa.isActive : true, // Default to true
        question: qa.question || '',
        answer: qa.answer || '',
        category: qa.category || '',
        options: Array.isArray(qa.options) ? qa.options : [],
      }));

      form.setFieldsValue({ qanda: initializedQandA });

      setQanda(initializedQandA);
      console.log(initializedQandA, 'q and a')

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
        })) || [],
        vtts: (lesson.video_url || []).map((urlObj, i) => {
          // Check if there is already a VTT for this video
          const vttUrl = (Array.isArray(lesson.video_url) && typeof lesson.video_url[i] === 'object')
            ? lesson.video_url[i].vtt_url
            : null;

          if (vttUrl) {
            return {
              uid: `existing-vtt-${index}-${i}`,
              name: vttUrl.split("/").pop(),
              displayName: vttUrl.split("/").pop(),
              status: "done",
              url: vttUrl,
              isExisting: true,
              videoIndex: i
            };
          }
          return null; // No VTT for this video
        }).filter(Boolean) // Remove nulls
      }));

      setLessons(initializedLessons);
    }
  }, [courseData, form]);


  const addOption = (qaId) => {
    setQanda(prevQanda =>
      prevQanda.map(qa =>
        qa._id === qaId  // ← Use _id
          ? { ...qa, options: [...qa.options, ""] }
          : qa
      )
    );
  };

  const removeOption = (qaId, optionIndex) => {
    setQanda(prevQanda =>
      prevQanda.map(qa =>
        qa._id === qaId  // ← Use _id
          ? {
            ...qa,
            options: qa.options.filter((_, index) => index !== optionIndex),
            correctAnswer: qa.options[optionIndex] === qa.correctAnswer ? '' : qa.correctAnswer
          }
          : qa
      )
    );
  };


  const updateOption = (qaId, optionIndex, value) => {
    setQanda(prevQanda =>
      prevQanda.map(qa =>
        qa._id === qaId  // ← Use _id
          ? {
            ...qa,
            options: qa.options.map((option, index) =>
              index === optionIndex ? value : option
            )
          }
          : qa
      )
    );
  };

  const handleVttUpload = (lessonIndex, info) => {
    const { fileList } = info;
    const updatedLessons = [...lessons];
    const lesson = updatedLessons[lessonIndex];

    // Map fileList to track new vs existing
    lesson.vtts = fileList.map((file, idx) => {
      if (file.originFileObj) {
        // New upload
        return {
          uid: file.uid,
          name: file.name,
          displayName: file.name,
          originFileObj: file.originFileObj,
          status: 'done',
          videoIndex: idx,
          isReplacement: true, // replacing or new
        };
      } else if (file.url) {
        // Existing VTT
        return {
          uid: file.uid,
          name: file.name,
          displayName: file.name,
          url: file.url,
          status: 'done',
          videoIndex: idx,
          isExisting: true,
        };
      }
      return null;
    }).filter(Boolean);

    setLessons(updatedLessons);
  };



  const removeVtt = (lessonIndex, uid) => {
    const updatedLessons = [...lessons];
    updatedLessons[lessonIndex].vtts = updatedLessons[lessonIndex].vtts.filter(f => f.uid !== uid);
    setLessons(updatedLessons);
  };



  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      console.log(values, 'val')

      if (!lessons || lessons.length === 0) {
        message.error("Please add at least one lesson");
        return;
      }

      const validQanda = qanda.filter(qa =>
        qa.question.trim() !== '' &&
        qa.correctAnswer.trim() !== '' &&
        qa.options.some(opt => opt.trim() !== '')
      );

      const formData = new FormData();
      formData.append("course_title", values.course_title);
      formData.append("course_description", values.course_description);
      formData.append("course_type", values.course_type);
      formData.append("price", values.price);
      formData.append("category", values.category);
      formData.append("duration", values.duration);
      formData.append("qanda", JSON.stringify(validQanda.map(qa => ({
        question: qa.question,
        correctAnswer: qa.correctAnswer,
        options: qa.options,
        isActive: qa.isActive,
        order: qa.order
      }))));

      if (courseImage && courseImage.length > 0) {
        formData.append(
          "course_image",
          courseImage[0].originFileObj || courseImage[0]
        );
      }

      if (coursePdf && coursePdf.length > 0) {
        console.log('Processing course PDFs:', coursePdf.length);

        coursePdf.forEach((pdf, index) => {
          const pdfFile = pdf.originFileObj || pdf;
          console.log(`Appending course PDF ${index}:`, {
            name: pdfFile.name,
            type: pdfFile.type,
            size: pdfFile.size,
            isFile: pdfFile instanceof File
          });

          if (pdfFile instanceof File) {
            formData.append("course_pdfs", pdfFile);
          } else {
            console.error(`PDF ${index} is not a File object:`, pdfFile);
          }
        });
      } else {
        console.log('No course PDFs to upload');
      }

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
          let newVideoCount = 0;

          lesson.videos.forEach((video, videoIndex) => {
            // Handle new video files
            if (video.originFileObj) {
              formData.append("lesson_videos", video.originFileObj, `lesson_${index}_${video.originFileObj.name}`);
              newVideoCount++;
            } else if (video instanceof File) {
              formData.append("lesson_videos", video, `lesson_${index}_${video.name}`);
              newVideoCount++;
            }

            // Handle existing video URLs - CRITICAL: send the URL string, not the object
            if (video.url && video.isExisting) {
              // Extract the actual URL string if it's an object
              const videoUrl = typeof video.url === 'object' ? video.url.video_url : video.url;
              formData.append(`lessons[${index}][video_urls][${videoIndex}]`, videoUrl);
              console.log(`Preserving existing video ${videoIndex}:`, videoUrl);
            }

            // Add video display names
            if (video.displayName || video.name) {
              formData.append(`lesson_video_names[${index}][${videoIndex}]`, video.displayName || video.name);
            }
          });

          console.log(`Lesson ${index}: ${newVideoCount} new videos, ${lesson.videos.length - newVideoCount} existing videos`);
        }

        // Handle VTT files for this specific lesson
        // Only append new files
        if (lesson.vtts && lesson.vtts.length > 0) {
          lesson.vtts.forEach((vtt, vttIndex) => {
            if (vtt.originFileObj instanceof File) {
              formData.append(
                "lesson_vtts",
                vtt.originFileObj,
                `lesson_${index}_video_${vttIndex}.vtt`
              );
            }

            // Always send displayName
            formData.append(
              `lesson_vtt_names[${index}][${vttIndex}]`,
              vtt.displayName || vtt.name
            );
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

      // Debug: Log what's being sent
      console.log('FormData contents:');
      for (let [key, value] of formData.entries()) {
        console.log(key, ':', value instanceof File ? `File: ${value.name}` : value);
      }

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
        "Failed to update course: " + (error.data?.message || "Check all Input Fields")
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
    console.log('PDF change info:', info);

    if (info.file.status === "removed") {
      setCoursePdf(prev => prev.filter(pdf => pdf.uid !== info.file.uid));
      return;
    }

    // Validate file type and size
    if (info.file.type !== "application/pdf") {
      message.error("Only PDF files are allowed");
      return;
    }

    if (info.file.size > 20 * 1024 * 1024) {
      message.error("PDF file size should not exceed 20MB");
      return;
    }

    // Update the state with the current file list
    console.log('Setting course PDFs:', info.fileList);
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

  const updateQA = (id, field, value) => {
    setQanda((prevQanda) =>
      prevQanda.map((qa) =>
        qa._id === id ? { ...qa, [field]: value } : qa
      )
    );
  };

  const removeQA = (id) => {
    setQanda(prevQanda => prevQanda.filter(qa => qa._id !== id));  // ← Use _id
  };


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
                label="Course Type"
                name="course_type"
                rules={[{ required: true, message: "Please select a course type" }]}
              >
                <Select placeholder="Select type">
                  <Select.Option value="course">Course</Select.Option>
                  <Select.Option value="workshop">Workshop</Select.Option>
                </Select>
              </Form.Item>


              <Form.Item
                name="category"
                label="Category"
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

              <Form.Item label="Course PDFs">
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
                                  <Tooltip title={pdf.name}>
                                    <a href={pdf.url} target="_blank" rel="noopener noreferrer" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '200px' }}>
                                      {truncateFileName(pdf.name || pdf.url?.split('/').pop())}
                                    </a>
                                  </Tooltip>
                                </div>
                                <Space>
                                  <Popconfirm
                                    title="Are you sure you want to delete this PDF?"
                                    onConfirm={() => handleDeleteCoursePdf(courseData._id, pdf.url)}
                                    okText="Yes"
                                    cancelText="No"
                                  >
                                    <Button
                                      size="small"
                                      danger
                                      icon={<DeleteOutlined />}
                                    />
                                  </Popconfirm>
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
                            name: truncateFileName(video.displayName || video.name),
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
                                      <div style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 0 }}>
                                        <PlayCircleOutlined style={{ marginRight: '8px', color: '#1890ff', flexShrink: 0 }} />
                                        <Tooltip title={video.name}>
                                          <span style={{
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                            minWidth: 0,
                                            flex: 1
                                          }}>
                                            {truncateFileName(video.name)}
                                          </span>
                                        </Tooltip>
                                      </div>
                                      <Space style={{ flexShrink: 0 }}>
                                        <Tooltip title="Remove video">
                                          <Button
                                            size="small"
                                            danger
                                            icon={<DeleteOutlined />}
                                            onClick={() => removeVideo(index, video.uid || video.url, lesson._id)}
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

                      <Form.Item label="Subtitle Files (.vtt)">
                        <Upload
                          accept=".vtt"
                          beforeUpload={() => false} // prevent auto upload
                          onChange={(info) => handleVttUpload(index, info)}
                          multiple
                          fileList={lesson.vtts?.map(file => ({
                            uid: file.uid || file.name,
                            name: file.displayName || file.name,
                            status: 'done',
                            originFileObj: file.originFileObj || file, // keep the File object
                            isExisting: file.isExisting || false,     // mark if it's already uploaded
                          })) || []}
                        >
                          <Button icon={<UploadOutlined />}>
                            Upload Subtitle (.vtt)
                          </Button>
                        </Upload>

                        {lesson.vtts && lesson.vtts.length > 0 && (
                          <div style={{ marginTop: '16px' }}>
                            <h4>Uploaded VTT Files:</h4>
                            <List
                              size="small"
                              dataSource={lesson.vtts}
                              renderItem={(file, fileIndex) => (
                                <List.Item key={file.uid}>
                                  <Card size="small" style={{ width: '100%' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                      <Space direction="vertical" size={0}>
                                        <span><strong>{file.name}</strong></span>
                                        <span style={{ fontSize: 12, color: '#666' }}>
                                          For Video {fileIndex + 1} {file.isReplacement && '(Replacement)'}
                                        </span>
                                      </Space>
                                      <Space>
                                        <Tooltip title="Remove VTT">
                                          <Button
                                            size="small"
                                            danger
                                            icon={<DeleteOutlined />}
                                            onClick={() => removeVtt(index, file.uid)}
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

                        {lesson.videos && lesson.videos.length > 0 && (
                          <Alert
                            style={{ marginTop: 8 }}
                            message={`This lesson has ${lesson.videos.length} video(s). Upload VTT files in the same order.`}
                            type="info"
                            showIcon
                          />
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
                            name: truncateFileName(file.displayName || file.name),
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
                                      <div style={{ display: 'flex', alignItems: 'center', flex: 1, minWidth: 0 }}>
                                        <FilePdfOutlined style={{ marginRight: '8px', color: '#ff4d4f', flexShrink: 0 }} />
                                        <Tooltip title={attachment.name}>
                                          <span style={{
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                            minWidth: 0,
                                            flex: 1
                                          }}>
                                            {truncateFileName(attachment.name)}
                                          </span>
                                        </Tooltip>
                                      </div>
                                      <Space style={{ flexShrink: 0 }}>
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
                  {index < lessons.length - 1 && <Divider />}
                </div>
              ))}

              <Button
                type="dashed"
                onClick={handleAddLesson}
                block
                icon={<PlusOutlined />}
                style={{ marginTop: 16 }}
              >
                Add Lesson
              </Button>
            </Panel>

            <Panel
              header={
                <div className="flex items-center gap-2">
                  <QuestionCircleOutlined className="text-blue-500" />
                  &nbsp;
                  <span>Q&A Section</span>
                  <Tag color="blue" size="small">Optional</Tag>
                </div>
              }
              key="qanda"
            >
              <div className="w-full border border-gray-200 rounded-xl p-5 bg-white">
                <div className="flex justify-between items-center mb-6 mt-2">
                  <div>
                    <Text type="secondary" className="text-sm">
                      Create questions to test your students' knowledge
                    </Text>
                  </div>
                  <Button
                    type="dashed"
                    onClick={addQA}
                    icon={<PlusOutlined />}
                    size="middle"
                  >
                    Add Q&A
                  </Button>
                </div>

                {qanda.length === 0 ? (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={
                      <Text type="secondary">
                        No Q&A items added yet. Click "Add Q&A" to get started.
                      </Text>
                    }
                  />
                ) : (
                  <div className="flex flex-col gap-6 w-full">
                    {qanda.map((qa, index) => (
                      <Card
                        key={qa._id}
                        size="small"
                        className="!w-full !max-w-full border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow"
                        bodyStyle={{ padding: "16px 16px 24px 16px" }}
                        title={
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-3">
                              {qa.question && (
                                <Text strong type="secondary" className="text-xs truncate max-w-xs">
                                  {qa.question.length > 40 ? `${qa.question.substring(0, 40)}...` : qa.question}
                                </Text>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <Text type="secondary" className="text-xs">
                                {qa.isActive ? 'Active' : 'Inactive'}
                              </Text>
                              <Switch
                                checked={qa.isActive}
                                onChange={(checked) =>
                                  updateQA(qa.id, "isActive", checked)
                                }
                                size="small"
                              />
                              <Popconfirm
                                title="Are you sure you want to delete this Q&A?"
                                onConfirm={() => removeQA(qa._id)}
                                okText="Yes"
                                cancelText="No"
                              >
                                <Button
                                  type="text"
                                  icon={<DeleteOutlined />}
                                  danger
                                  size="small"
                                />
                              </Popconfirm>
                            </div>
                          </div>
                        }
                      >
                        <div className="flex flex-col gap-4 w-full mt-4">
                          {/* Question Field */}
                          <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium">
                              Question <span className="text-red-500">*</span>
                            </label>
                            <TextArea
                              placeholder="Enter your question..."
                              value={qa.question}
                              onChange={(e) =>
                                updateQA(qa._id, "question", e.target.value)
                              }
                              maxLength={500}
                              showCount
                              rows={2}
                              className={!qa.question.trim() ? 'border-red-300' : ''}
                            />
                          </div>

                          {/* Options Field */}
                          <div className="w-full mb-4">
                            <Text strong className="text-sm">
                              Options <span className="text-red-500">*</span>
                            </Text>
                            <Text type="secondary" className="text-xs ml-2">
                              (Minimum 2 options required)
                            </Text>

                            <div className="mt-2">
                              {qa.options.map((option, optionIndex) => (
                                <Space
                                  key={optionIndex}
                                  style={{ display: "flex", marginBottom: 8 }}
                                  align="baseline"
                                >
                                  <Input
                                    placeholder={`Option ${optionIndex + 1}`}
                                    value={option}
                                    onChange={(e) =>
                                      updateOption(qa._id, optionIndex, e.target.value)
                                    }
                                    style={{ flexGrow: 1 }}
                                    className={!option.trim() ? 'border-red-300' : ''}
                                  />
                                  {qa.options.length > 2 && (
                                    <Button
                                      icon={<DeleteOutlined />}
                                      onClick={() => removeOption(qa.id, optionIndex)}
                                      danger
                                      size="small"
                                      type="text"
                                    />
                                  )}
                                </Space>
                              ))}

                              {qa.options.length < 6 && (
                                <Button
                                  type="dashed"
                                  onClick={() => addOption(qa._id)}
                                  block
                                  icon={<PlusOutlined />}
                                  style={{ marginTop: 8 }}
                                  size="small"
                                >
                                  Add Option
                                </Button>
                              )}
                            </div>
                          </div>

                          {/* Correct Answer Field */}
                          <div className="flex flex-col gap-2">
                            <label className="text-sm font-medium">
                              Correct Answer <span className="text-red-500">*</span>
                            </label>
                            <Select
                              placeholder="Select correct answer"
                              value={qa.correctAnswer}
                              onChange={(value) =>
                                updateQA(qa._id, "correctAnswer", value)
                              }
                              className={`w-full ${!qa.correctAnswer.trim() ? 'border-red-300' : ''}`}
                              style={{ width: '100%' }}
                            >
                              {qa.options
                                .filter((opt) => opt.trim() !== "")
                                .map((option, optIdx) => (
                                  <Select.Option key={optIdx} value={option}>
                                    {option}
                                  </Select.Option>
                                ))}
                            </Select>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}

                {qanda.length > 0 && (
                  <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                    <Text type="secondary" className="text-sm">
                      Total Questions: {qanda.length} |
                      Active: {qanda.filter(qa => qa.isActive).length} |
                      Inactive: {qanda.filter(qa => !qa.isActive).length}
                    </Text>
                  </div>
                )}
              </div>
            </Panel>

          </Collapse>
        </Form>
      </Spin>
    </Modal>
  );
};

export default EditCourseModal;