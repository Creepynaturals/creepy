import React, { useEffect } from "react";
import {
  Modal,
  Form,
  Input,
  Button,
  Upload,
  Space,
  Card,
  Typography,
  message,
} from "antd";
import { PlusOutlined, UploadOutlined, DeleteOutlined } from "@ant-design/icons";
import { useEditOfflineCourseMutation, useViewOfflineCourseQuery } from "../../../../frontend/src/Slices/AdminApi";

const { TextArea } = Input;
const { Title } = Typography;

const EditOfflineCourse = ({ visible, onClose, courseId }) => {
  const [form] = Form.useForm();
  const { data, isLoading } = useViewOfflineCourseQuery(courseId);
  const [editOfflineCourse, { isLoading: isSubmitting }] = useEditOfflineCourseMutation();

  useEffect(() => {
    if (data?.offline) {
      const course = data.offline;
      form.setFieldsValue({
        ...course,
        syllabus: course.syllabus?.map((lesson) => ({
          lesson_name: lesson.lesson_name,
          lesson_keys: lesson.lesson_keys.join(", "),
        })),
      });
    }
  }, [data]);

  const handleFinish = async (values) => {
    const formData = new FormData();
    formData.append("courseId", courseId);
    formData.append("description", values.course_description);
    formData.append("price", values.price);
    formData.append("duration", values.course_duration);
    if (values.course_image?.file) {
      formData.append("course_image", values.course_image.file.originFileObj);
    }

    const formattedSyllabus = values.syllabus.map((lesson) => ({
      lesson_name: lesson.lesson_name,
      lesson_keys: lesson.lesson_keys.split(",").map((k) => k.trim()),
    }));
    formData.append("syllabus", JSON.stringify(formattedSyllabus));

    try {
      await editOfflineCourse(formData).unwrap();
      message.success("Course updated successfully");
      onClose();
    } catch (err) {
      message.error("Failed to update course");
    }
  };

  return (
    <Modal
      open={visible}
      onCancel={onClose}
      onOk={() => form.submit()}
      confirmLoading={isSubmitting}
      title="Edit Course Details"
      okText="Update"
      width={800}
    >
      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <Form.Item label="Course Name" name="course_title" rules={[{ required: true }]}>
          <Input disabled />
        </Form.Item>

        <Form.Item label="Description" name="course_description" rules={[{ required: true }]}>
          <TextArea rows={3} />
        </Form.Item>

        <Form.Item label="Price" name="price" rules={[{ required: true }]}>
          <Input type="number" />
        </Form.Item>

        <Form.Item label="Duration (in minutes)" name="course_duration" rules={[{ required: true }]}>
          <Input type="number" />
        </Form.Item>

        <Form.Item label="Upload Course Image" name="course_image">
          <Upload maxCount={1} beforeUpload={() => false}>
            <Button icon={<UploadOutlined />}>Upload Image</Button>
          </Upload>
        </Form.Item>

        {/* Syllabus Builder */}
        <Form.List name="syllabus">
          {(fields, { add, remove }) => (
            <div>
              <Title level={5}>Syllabus</Title>
              {fields.map(({ key, name }) => (
                <Card
                  key={key}
                  type="inner"
                  title={`Lesson ${key + 1}`}
                  extra={
                    <Button
                      type="text"
                      icon={<DeleteOutlined />}
                      danger
                      onClick={() => remove(name)}
                    />
                  }
                  style={{ marginBottom: 16 }}
                >
                  <Form.Item
                    name={[name, "lesson_name"]}
                    label="Lesson Name"
                    rules={[{ required: true }]}
                  >
                    <Input />
                  </Form.Item>
                  <Form.Item
                    name={[name, "lesson_keys"]}
                    label="Lesson Key Points (comma-separated)"
                    rules={[{ required: true }]}
                  >
                    <Input />
                  </Form.Item>
                </Card>
              ))}
              <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                Add Lesson
              </Button>
            </div>
          )}
        </Form.List>
      </Form>
    </Modal>
  );
};

export default EditOfflineCourse;
