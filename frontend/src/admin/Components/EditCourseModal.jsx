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
} from "@ant-design/icons";
import { useUpdateCourseMutation } from "../../Slices/AdminApi";

const { Panel } = Collapse;
const { TextArea } = Input;
const { Title } = Typography;

const EditCourseModal = ({ isOpen, onClose, courseData, categories, onCourseUpdated }) => {
  const [form] = Form.useForm();
  const [courseImage, setCourseImage] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [videoFiles, setVideoFiles] = useState({});
  const [pdfFiles, setPdfFiles] = useState({});
  const [updateCourse, { isLoading }] = useUpdateCourseMutation();

  useEffect(() => {
    if (courseData) {
      form.setFieldsValue({
        course_title: courseData.course_title?.replace(/"/g, ""),
        course_description: courseData.course_description,
        price: courseData.price,
        category: courseData.category._id,
      });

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

      if (courseImage) {
        formData.append("course_image", courseImage);
      }

      lessons.forEach((lesson, index) => {
        formData.append(`lessons[${index}][title]`, lesson.title || `Lesson ${index + 1}`);
        formData.append(`lessons[${index}][duration]`, lesson.duration || "0");
        formData.append(`lessons[${index}][description]`, lesson.description || "");
        formData.append(`lessons[${index}][_id]`, lesson._id);

        if (lesson.video instanceof File) {
          formData.append("lesson_videos", lesson.video);
        } else if (lesson.video_url) {
          formData.append(`lessons[${index}][video_url]`, lesson.video_url);
        }

        console.log(lesson, 'lesson')

        if (lesson.attachments && lesson.attachments.length > 0) {
          lesson.attachments.forEach((attachment, attachmentIndex) => {
            if (attachment.originFileObj) {
              const renamedFile = new File(
                [attachment.originFileObj],
                `lesson_${index}_pdf_${attachmentIndex}_${attachment.originFileObj.name}`,
                { type: attachment.originFileObj.type }
              );
              formData.append("lesson_pdfs", renamedFile);
            } else if (attachment.pdf_url) {
              formData.append(`lessons[${index}][attachments][${attachmentIndex}][pdf_url]`, attachment.pdf_url);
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
      message.error("Failed to update course: " + (error.data?.message || "Unknown error"));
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
        _id: Date.now().toString(),
        title: "",
        description: "",
        duration: 0,
        video_url: "",
        attachments: [],
      },
    ]);
  };

  const handleLessonChange = (index, field, value) => {
    const updatedLessons = [...lessons];
    updatedLessons[index][field] = value;
    setLessons(updatedLessons);
    console.log(`Updated lesson ${index}, field ${field}:`, value);
  };

  const handleRemoveLesson = (index) => {
    const updatedLessons = [...lessons];
    updatedLessons.splice(index, 1);
    setLessons(updatedLessons);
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
        <Button key="submit" type="primary" loading={isLoading} onClick={handleSubmit}>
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
                rules={[{ required: true, message: "Please enter course title" }]}
              >
                <Input placeholder="Enter course title" />
              </Form.Item>

              <Form.Item
                name="category"
                label="Category"
                rules={[{ required: true, message: "Please select a category" }]}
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
                rules={[{ required: true, message: "Please enter course description" }]}
              >
                <TextArea rows={4} placeholder="Enter course description" />
              </Form.Item>

              <Form.Item name="price" label="Price (₹)" rules={[{ required: true, message: "Please enter price" }]}>
                <InputNumber min={0} style={{ width: "100%" }} />
              </Form.Item>

              <Form.Item label="Course Image" name="course_image">
                <Upload
                  maxCount={1}
                  listType="picture-card"
                  beforeUpload={() => false}
                  onChange={handleImageChange}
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
                <div key={lesson._id}>
                  <Collapse>
                    <Panel header={lesson.title || `Lesson ${index + 1}`} key={index} extra={
                      <Button icon={<DeleteOutlined />} onClick={() => handleRemoveLesson(index)} danger />
                    }>
                      <Form.Item label="Lesson Title">
                        <Input value={lesson.title} onChange={(e) => handleLessonChange(index, "title", e.target.value)} />
                      </Form.Item>

                      <Form.Item label="Lesson Description">
                        <TextArea value={lesson.description} onChange={(e) => handleLessonChange(index, "description", e.target.value)} rows={3} />
                      </Form.Item>

                      <Form.Item label="Duration (minutes)">
                        <InputNumber min={0} value={lesson.duration} onChange={(value) => handleLessonChange(index, "duration", value)} style={{ width: "100%" }} />
                      </Form.Item>

                      <Form.Item label="Video">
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

                      <Form.Item label="PDF Attachments">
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
                    </Panel>
                  </Collapse>
                  <Divider />
                </div>
              ))}

              <Button type="dashed" onClick={handleAddLesson} icon={<PlusOutlined />}>Add Lesson</Button>
            </Panel>
          </Collapse>
        </Form>
      </Spin>
    </Modal>
  );
};

export default EditCourseModal;



