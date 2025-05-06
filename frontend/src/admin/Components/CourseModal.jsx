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
} from "antd";
import { PlusOutlined, UploadOutlined } from "@ant-design/icons";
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
  const [coursePdf, setCoursePdf] = useState(null)
  const [lessons, setLessons] = useState([]);
  const [addCourse, { isLoading }] = useAddCourseMutation();

  console.log(categories, "category");

  useEffect(() => {
    if (isLessonsModalOpen && lessons.length === 0) {
      addLesson();
    }
  }, [isLessonsModalOpen]);

  const handleImageUpload = ({ file }) => {
    setCourseImage(file);
    console.log("Course image set:", file);
  };

  const handleCoursePdfUpload = ({ file }) => {
    if (file.type !== "application/pdf") {
      message.error("Only PDF files are allowed");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      message.error("PDF file size should not exceed 5MB");
      return;
    }

    setCoursePdf(file);
  };


  const addLesson = () => {
    const newLesson = {
      id: lessons.length + 1,
      title: "",
      video: null,
      duration: "",
      description: "",
    };
    setLessons([...lessons, newLesson]);
    console.log("Lesson added:", newLesson);
  };

  const handleLessonChange = (index, field, value) => {
    const updatedLessons = [...lessons];
    updatedLessons[index][field] = value;
    setLessons(updatedLessons);
    console.log(`Updated lesson ${index}, field ${field}:`, value);
  };

  const handleVideoUpload = (index, file) => {
    handleLessonChange(index, "video", file);
    console.log(`Video uploaded for lesson ${index}:`, file);
  };

  const handlePdfUpload = (index, fileList) => {
    const files = fileList.fileList || fileList;
    handleLessonChange(index, "attachments", files);
    console.log(`PDFs uploaded for lesson ${index}:`, files);
  };

  const resetForm = () => {
    form.resetFields();
    setLessons([]);
    setCourseImage(null);
    setCoursePdf(null)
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
        message.error('Please upload a course pdf')
        return;
      }

      if (lessons.length === 0) {
        message.error("Please add at least one lesson");
        return;
      }

      if (lessons.some((l) => !l.video)) {
        message.error("Each lesson must have a video");
        return;
      }

      console.log("Preparing form data for submission");
      const formData = new FormData();

      formData.append("course_title", values.name);
      formData.append("course_description", values.description);
      // formData.append("type", values.type);
      formData.append("category", values.category);
      formData.append("price", values.price);
      formData.append("course_duration", values.duration);
      formData.append("course_image", courseImage);
      formData.append("course_pdf", coursePdf)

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
        formData.append(`lesson_videos`, lesson.video);
        if (lesson.attachments && lesson.attachments.length > 0) {
          lesson.attachments.forEach((attachment, attachmentIndex) => {
            if (attachment.originFileObj) {
              const renamedFile = new File(
                [attachment.originFileObj],
                `lesson_${index}_pdf_${attachmentIndex}_${attachment.originFileObj.name}`,
                { type: attachment.originFileObj.type }
              );
              formData.append("lesson_pdfs", renamedFile);
            }
          });
        }
      });

      for (let [key, value] of formData.entries()) {
        console.log(`${key}: ${value instanceof File ? value.name : value}`);
      }

      console.log("Submitting course data to API");
      const response = await addCourse(formData).unwrap();
      console.log("API response:", response);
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
            rules={[{ required: true, message: "Please enter course name" }]}
          >
            <Input placeholder="Enter course name" />
          </Form.Item>
          <Form.Item
            label="Description"
            name="description"
            rules={[{ required: true, message: "Please enter description" }]}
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
            rules={[{ required: true, message: "Please enter price" }]}
          >
            <Input type="number" placeholder="Enter price" />
          </Form.Item>
          <Form.Item
            label="Duration (in minutes)"
            name="duration"
            rules={[{ required: true, message: "Please enter duration" }]}
          >
            <Input type="number" placeholder="Enter course duration" />
          </Form.Item>
          <Form.Item
            label="Upload Course Image"
            required
            tooltip="Course image is required"
          >
            <Upload
              beforeUpload={() => false}
              onChange={handleImageUpload}
              maxCount={1}
              fileList={
                courseImage
                  ? [{ uid: "1", name: courseImage.name, status: "done" }]
                  : []
              }
            >
              <Button icon={<UploadOutlined />}>Upload Image</Button>
            </Upload>
          </Form.Item>
          <Form.Item
            label="Upload Course Pdf"
            required
            tooltip="Course pdf is required"
          >
            <Upload
              beforeUpload={() => false}
              onChange={handleCoursePdfUpload}
              maxCount={1}
              fileList={
                coursePdf
                  ? [{ uid: "1", name: coursePdf.name, status: "done" }]
                  : []
              }
            >
              <Button icon={<UploadOutlined />}>Upload Pdf</Button>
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
            <Steps direction="vertical" current={lessons.length}>
              {lessons.map((lesson, index) => (
                <Step
                  key={lesson.id}
                  title={`Lesson ${index + 1}`}
                  description={
                    <>
                      <Divider />
                      <Form layout="vertical">
                        <Form.Item label="Lesson Title">
                          <Input
                            placeholder="Enter lesson title"
                            value={lesson.title}
                            onChange={(e) =>
                              handleLessonChange(index, "title", e.target.value)
                            }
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
                          label="Upload Video"
                          required
                          tooltip="Video is required for each lesson"
                        >
                          <Upload
                            beforeUpload={() => false}
                            onChange={({ file }) =>
                              handleVideoUpload(index, file)
                            }
                            maxCount={1}
                            fileList={
                              lesson.video
                                ? [
                                  {
                                    uid: index,
                                    name: lesson.video.name,
                                    status: "done",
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

                        <Form.Item
                          label="Lesson Attachments (PDF)"
                          tooltip="PDF files only, max 5MB each"
                        >
                          <Upload
                            beforeUpload={(file) => {
                              const isPDF = file.type === "application/pdf";
                              const isLt5M = file.size / 1024 / 1024 < 5;

                              if (!isPDF) {
                                message.error("Only PDF files are allowed!");
                              }
                              if (!isLt5M) {
                                message.error("PDF must be smaller than 5MB!");
                              }

                              return false;
                            }}
                            onChange={(info) => handlePdfUpload(index, info)}
                            multiple={true}
                            fileList={lesson.attachments || []}
                          >
                            <Button icon={<UploadOutlined />}>
                              Upload PDF
                            </Button>
                          </Upload>
                        </Form.Item>

                        <Form.Item label="Lesson Description">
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
