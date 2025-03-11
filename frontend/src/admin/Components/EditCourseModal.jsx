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
  Space,
  Spin,
  Typography,
  Divider,
} from "antd";
import {
  PlusOutlined,
  UploadOutlined,
  DeleteOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";
import { useUpdateCourseMutation } from "../../Slices/AdminApi";

const { Panel } = Collapse;
const { TextArea } = Input;
const { Title } = Typography;

const EditCourseModal = ({
  isOpen,
  onClose,
  courseData,
  categories,
  onCourseUpdated,
}) => {
  const [form] = Form.useForm();
  const [courseImage, setCourseImage] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [updateCourse, { isLoading }] = useUpdateCourseMutation();

  useEffect(() => {
    if (courseData) {
      form.setFieldsValue({
        course_title: courseData.course_title?.replace(/"/g, ""),
        course_description: courseData.course_description,
        price: courseData.price,
        course_duration: courseData.course_duration,
        category: courseData.category,
      });
      setLessons(courseData.lessons || []);
    }
  }, [courseData, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      const formData = new FormData();
      formData.append("course_title", values.course_title);
      formData.append("course_description", values.course_description);
      formData.append("price", values.price);
      formData.append("course_duration", values.course_duration);
      formData.append("category", values.category);

      if (courseImage) {
        formData.append("course_image", courseImage);
      }

      // Add lessons to form data
      if (lessons.length > 0) {
        formData.append("lessons", JSON.stringify(lessons));

        // Handle lesson videos and PDFs if needed
        lessons.forEach((lesson, index) => {
          if (lesson.videoFile) {
            formData.append("lesson_videos", lesson.videoFile);
          }

          if (lesson.pdfFiles && lesson.pdfFiles.length > 0) {
            lesson.pdfFiles.forEach((pdf, pdfIndex) => {
              formData.append("lesson_pdfs", pdf.originFileObj);
            });
          }
        });
      }

      const response = await updateCourse({
        courseId: courseData._id,
        formData,
      }).unwrap();

      message.success("Course updated successfully");
      onCourseUpdated();
      onClose();
    } catch (error) {
      console.error("Failed to update course:", error);
      message.error(
        "Failed to update course: " +
          (error.data?.message || error.message || "Unknown error")
      );
    }
  };

  const handleImageChange = (info) => {
    if (info.file.status === "removed") {
      setCourseImage(null);
      return;
    }
    setCourseImage(info.file.originFileObj);
  };

  const handleAddLesson = () => {
    setLessons([
      ...lessons,
      {
        _id: Date.now().toString(), // Temporary ID for new lessons
        title: "",
        description: "",
        duration: 0,
        video_url: "",
        attachments: [],
      },
    ]);
  };

  const handleLessonChange = (index, key, value) => {
    const updatedLessons = [...lessons];
    updatedLessons[index] = {
      ...updatedLessons[index],
      [key]: value,
    };
    setLessons(updatedLessons);
  };

  const handleRemoveLesson = (index) => {
    const updatedLessons = [...lessons];
    updatedLessons.splice(index, 1);
    setLessons(updatedLessons);
  };

  const handleVideoUpload = (file, index) => {
    const updatedLessons = [...lessons];
    updatedLessons[index] = {
      ...updatedLessons[index],
      videoFile: file,
    };
    setLessons(updatedLessons);
    return false; // Prevent default upload behavior
  };

  const handlePdfUpload = (fileList, index) => {
    const updatedLessons = [...lessons];
    updatedLessons[index] = {
      ...updatedLessons[index],
      pdfFiles: fileList,
    };
    setLessons(updatedLessons);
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

              <Space
                style={{ display: "flex", justifyContent: "space-between" }}
              >
                <Form.Item
                  name="price"
                  label="Price (₹)"
                  rules={[{ required: true, message: "Please enter price" }]}
                  style={{ width: "48%" }}
                >
                  <InputNumber
                    min={0}
                    style={{ width: "100%" }}
                    formatter={(value) => `₹ ${value}`}
                    parser={(value) => value.replace(/₹\s?/g, "")}
                  />
                </Form.Item>

                <Form.Item
                  name="course_duration"
                  label="Duration (minutes)"
                  rules={[{ required: true, message: "Please enter duration" }]}
                  style={{ width: "48%" }}
                >
                  <InputNumber
                    min={1}
                    style={{ width: "100%" }}
                    addonAfter={<ClockCircleOutlined />}
                  />
                </Form.Item>
              </Space>

              <Form.Item label="Course Image" name="course_image">
                <Upload
                  maxCount={1}
                  listType="picture-card"
                  beforeUpload={() => false}
                  onChange={handleImageChange}
                  defaultFileList={
                    courseData?.course_image
                      ? [
                          {
                            uid: "-1",
                            name: "Current Image",
                            status: "done",
                            url: courseData.course_image,
                          },
                        ]
                      : []
                  }
                >
                  <div>
                    <PlusOutlined />
                    <div style={{ marginTop: 8 }}>Upload</div>
                  </div>
                </Upload>
              </Form.Item>
            </Panel>

            <Panel header="Lessons" key="lessons">
              {lessons.map((lesson, index) => (
                <div key={lesson._id || index}>
                  <Collapse>
                    <Panel
                      header={lesson.title || `Lesson ${index + 1}`}
                      key={index}
                      extra={
                        <Button
                          icon={<DeleteOutlined />}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveLesson(index);
                          }}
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
                          placeholder="Lesson title"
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
                          placeholder="Lesson description"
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

                      <Form.Item label="Video">
                        <Upload
                          maxCount={1}
                          beforeUpload={(file) =>
                            handleVideoUpload(file, index)
                          }
                          listType="text"
                          defaultFileList={
                            lesson.video_url
                              ? [
                                  {
                                    uid: "-1",
                                    name: "Current Video",
                                    status: "done",
                                    url: lesson.video_url,
                                  },
                                ]
                              : []
                          }
                        >
                          <Button icon={<UploadOutlined />}>
                            Upload Video
                          </Button>
                        </Upload>
                      </Form.Item>

                      <Form.Item label="PDF Attachments">
                        <Upload
                          multiple
                          listType="text"
                          beforeUpload={() => false}
                          onChange={({ fileList }) =>
                            handlePdfUpload(fileList, index)
                          }
                          defaultFileList={
                            lesson.attachments?.map((attachment, i) => ({
                              uid: `-attachment-${i}`,
                              name: `Attachment ${i + 1}`,
                              status: "done",
                              url: attachment.pdf_url,
                            })) || []
                          }
                        >
                          <Button icon={<UploadOutlined />}>Upload PDFs</Button>
                        </Upload>
                      </Form.Item>
                    </Panel>
                  </Collapse>
                  <Divider style={{ margin: "12px 0" }} />
                </div>
              ))}

              <Button
                type="dashed"
                onClick={handleAddLesson}
                style={{ width: "100%", marginTop: 16 }}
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
