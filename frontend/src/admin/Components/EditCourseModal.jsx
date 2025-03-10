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
import { UploadOutlined } from "@ant-design/icons";
import { useUpdateCourseMutation } from "../../Slices/AdminApi";

const { Option } = Select;
const { Step } = Steps;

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
        name: courseData.name,
        description: courseData.description,
        category: courseData.category,
        price: courseData.price,
        duration: courseData.duration,
      });
      setLessons(courseData.lessons || []);
    }
  }, [courseData, form]);

  const handleImageUpload = ({ file }) => setCourseImage(file);

  const handleLessonChange = (index, field, value) => {
    const updatedLessons = [...lessons];
    updatedLessons[index][field] = value;
    setLessons(updatedLessons);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const formData = new FormData();
      formData.append("course_title", values.name);
      formData.append("course_description", values.description);
      formData.append("category", values.category);
      formData.append("price", values.price);
      formData.append("course_duration", values.duration);
      if (courseImage) formData.append("course_image", courseImage);
      lessons.forEach((lesson, index) => {
        formData.append(`lessons[${index}][title]`, lesson.title);
        formData.append(`lessons[${index}][duration]`, lesson.duration);
        formData.append(`lessons[${index}][description]`, lesson.description);
      });
      await updateCourse({ id: courseData.id, data: formData }).unwrap();
      message.success("Course updated successfully");
      onCourseUpdated();
      onClose();
    } catch (error) {
      message.error(error?.data?.message || "Failed to update course");
    }
  };

  return (
    <Modal
      title="Edit Course"
      open={isOpen}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          Cancel
        </Button>,
        <Button
          key="save"
          type="primary"
          onClick={handleSubmit}
          loading={isLoading}
        >
          Save Changes
        </Button>,
      ]}
    >
      <Form layout="vertical" form={form}>
        <Form.Item label="Course Name" name="name" rules={[{ required: true }]}>
          {" "}
          <Input />{" "}
        </Form.Item>
        <Form.Item
          label="Description"
          name="description"
          rules={[{ required: true }]}
        >
          {" "}
          <Input.TextArea />{" "}
        </Form.Item>
        <Form.Item
          label="Category"
          name="category"
          rules={[{ required: true }]}
        >
          {" "}
          <Select>
            {categories.map((cat) => (
              <Option key={cat._id} value={cat._id}>
                {cat.name}
              </Option>
            ))}
          </Select>{" "}
        </Form.Item>
        <Form.Item label="Price" name="price" rules={[{ required: true }]}>
          {" "}
          <Input type="number" />{" "}
        </Form.Item>
        <Form.Item
          label="Duration (in minutes)"
          name="duration"
          rules={[{ required: true }]}
        >
          {" "}
          <Input type="number" />{" "}
        </Form.Item>
        <Form.Item label="Upload Course Image">
          {" "}
          <Upload
            beforeUpload={() => false}
            onChange={handleImageUpload}
            maxCount={1}
          >
            <Button icon={<UploadOutlined />}>Upload Image</Button>
          </Upload>{" "}
        </Form.Item>
      </Form>
      <Divider />
      <Steps direction="vertical">
        {lessons.map((lesson, index) => (
          <Step
            key={lesson.id}
            title={`Lesson ${index + 1}`}
            description={
              <Form layout="vertical">
                <Form.Item label="Lesson Title">
                  {" "}
                  <Input
                    value={lesson.title}
                    onChange={(e) =>
                      handleLessonChange(index, "title", e.target.value)
                    }
                  />{" "}
                </Form.Item>
                <Form.Item label="Duration (in minutes)">
                  {" "}
                  <Input
                    type="number"
                    value={lesson.duration}
                    onChange={(e) =>
                      handleLessonChange(index, "duration", e.target.value)
                    }
                  />{" "}
                </Form.Item>
              </Form>
            }
          />
        ))}
      </Steps>
    </Modal>
  );
};

export default EditCourseModal;
