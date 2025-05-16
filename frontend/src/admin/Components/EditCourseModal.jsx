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
} from "antd";
import {
  PlusOutlined,
  UploadOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import {
  useUpdateCourseMutation,
  useDeleteLessonMutation,
} from "../../../../frontend/src/Slices/AdminApi";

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
  const [courseImage, setCourseImage] = useState([]);
  const [coursePdf, setCoursePdf] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [videoFiles, setVideoFiles] = useState({});
  const [pdfFiles, setPdfFiles] = useState({});
  const [updateCourse, { isLoading }] = useUpdateCourseMutation();
  const [deleteLesson] = useDeleteLessonMutation();
  console.log(courseData, "course-data");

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

      setLessons(courseData.lessons || []);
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

      if (lessons.some((l) => !l.video && !l.video_url)) {
        message.error("Each lesson must have a video");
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

        if (lesson._id) {
          formData.append(`lessons[${index}][_id]`, lesson._id);
        }

        if (lesson.video && lesson.video.originFileObj) {
          formData.append("lesson_videos", lesson.video.originFileObj);
        } else if (lesson.video instanceof File) {
          formData.append("lesson_videos", lesson.video);
        } else if (lesson.video_url) {
          formData.append(`lessons[${index}][video_url]`, lesson.video_url);
        }

        if (lesson.attachments && lesson.attachments.length > 0) {
          lesson.attachments.forEach((attachment, attachmentIndex) => {
            if (attachment.originFileObj) {
              formData.append("lesson_pdfs", attachment.originFileObj);
            } else if (attachment.pdf_url) {
              formData.append(
                `lessons[${index}][attachments][${attachmentIndex}][pdf_url]`,
                attachment.pdf_url
              );
            }
          });
        }
      });

      console.log("FormData Entries:");
      for (let pair of formData.entries()) {
        console.log(pair[0], pair[1] instanceof File ? pair[1].name : pair[1]);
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
          await deleteLesson(lessonId).unwrap();
          message.success("Lesson deleted successfully");
          refetch();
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

      if (file.size > 5 * 1024 * 1024) {
        message.error("PDF file size should not exceed 5MB");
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
        video_url: "",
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

  const handleVideoUpload = (index, file) => {
    console.log(file, "file");

    const renamedFile = new File(
      [file.originFileObj || file],
      `lesson_${index}_video_${file.name || file.originFileObj.name}`,
      { type: file.type || file.originFileObj.type }
    );

    const updatedLessons = [...lessons];
    const updatedLesson = { ...updatedLessons[index] };

    updatedLesson.video = renamedFile;

    updatedLessons[index] = updatedLesson;

    setLessons(updatedLessons);

    console.log(`Video uploaded for lesson ${index}:`, renamedFile);
  };

  const handlePdfUpload = (index, fileList) => {
    const files = fileList.fileList || fileList;

    const renamedFiles = files.map((file, fileIndex) => {
      if (file.originFileObj) {
        const renamedFile = new File(
          [file.originFileObj],
          `lesson_${index}_pdf_${fileIndex}_${file.originFileObj.name}`,
          { type: file.originFileObj.type }
        );
        return {
          ...file,
          originFileObj: renamedFile,
        };
      }
      return file;
    });

    handleLessonChange(index, "attachments", renamedFiles);
    console.log(`PDFs uploaded for lesson ${index}:`, renamedFiles);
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

                      <Form.Item label="Video">
                        {lesson.video_url && (
                          <div style={{ marginBottom: "8px" }}>
                            <div>Current video:</div>
                            <a
                              href={lesson.video_url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {lesson.video_url.split("/").pop()}
                            </a>
                          </div>
                        )}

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
                            {lesson.video_url && !lesson.video
                              ? "Replace Video"
                              : "Upload Video"}
                          </Button>
                        </Upload>
                      </Form.Item>

                      <Form.Item label="PDF Attachments">
                        {lesson.attachments &&
                          lesson.attachments.length > 0 && (
                            <div style={{ marginBottom: "8px" }}>
                              <div>Current attachments:</div>
                              {lesson.attachments.map(
                                (attachment, idx) =>
                                  attachment.pdf_url &&
                                  !attachment.originFileObj && (
                                    <div
                                      key={idx}
                                      style={{
                                        display: "flex",
                                        alignItems: "center",
                                        marginBottom: "4px",
                                      }}
                                    >
                                      <a
                                        href={attachment.pdf_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                      >
                                        {attachment.pdf_url.split("/").pop()}
                                      </a>
                                    </div>
                                  )
                              )}
                            </div>
                          )}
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
                          fileList={
                            lesson.attachments?.filter(
                              (att) => att.originFileObj
                            ) || []
                          }
                        >
                          <Button icon={<UploadOutlined />}>
                            {lesson.attachments?.some(
                              (att) => att.pdf_url && !att.originFileObj
                            )
                              ? "Add More PDFs"
                              : "Upload PDF"}
                          </Button>
                        </Upload>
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
