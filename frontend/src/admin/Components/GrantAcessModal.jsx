import React, { useEffect, useState } from "react";
import { Modal, Form, Select, InputNumber, Button, message, Spin } from "antd";
import {
  useGrantAccessMutation,
  useGetAllCoursesQuery,
} from "../../Slices/AdminApi";

const { Option } = Select;

const GrantAccessModal = ({ open, onCancel, user }) => {
  const [form] = Form.useForm();
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedLessons, setSelectedLessons] = useState([]);

  // Fetch courses
  const { data: coursesData, isLoading: coursesLoading } =
    useGetAllCoursesQuery();
  const [grantAccess, { isLoading: grantingAccess }] = useGrantAccessMutation();

  useEffect(() => {
    if (user) {
      form.setFieldsValue({ userId: user._id });
    }
  }, [user, form]);

  // Handle course selection change
  const handleCourseChange = (courseId) => {
    setSelectedCourse(courseId);
    setSelectedLessons([]); // Reset lessons when course changes
    form.setFieldsValue({ lessonIds: [] });
  };

  // Handle lesson selection
  const handleLessonChange = (lessonIds) => {
    setSelectedLessons(lessonIds);
  };

  const onFinish = async (values) => {
    try {
      const payload = {
        userId: values.userId,
        courseId: values.courseId,
        lessonIds: values.lessonIds, // Sending as an array
        accessType: values.accessType,
        duration:
          values.accessType === "Temporary" ? values.duration : undefined,
      };

      await grantAccess(payload).unwrap();
      message.success("Access granted successfully!");
      form.resetFields();
      setSelectedCourse(null);
      setSelectedLessons([]);
      onCancel(); // Close modal
    } catch (error) {
      console.error(error);
      message.error(error.data?.message || "Failed to grant access.");
    }
  };

  return (
    <Modal title="Grant Access" open={open} onCancel={onCancel} footer={null}>
      {coursesLoading ? (
        <Spin size="large" />
      ) : (
        <Form form={form} layout="vertical" onFinish={onFinish}>
          {/* User ID (Disabled) */}
          <Form.Item name="userId" label="User ID" rules={[{ required: true }]}>
            <Select disabled>
              {user && (
                <Option value={user._id}>
                  {user.name} ({user.email})
                </Option>
              )}
            </Select>
          </Form.Item>

          {/* Access Type */}
          <Form.Item
            name="accessType"
            label="Access Type"
            rules={[{ required: true }]}
          >
            <Select placeholder="Select access type">
              <Option value="Permanent">Permanent</Option>
              <Option value="Temporary">Temporary</Option>
            </Select>
          </Form.Item>

          {/* Course Selection */}
          <Form.Item
            name="courseId"
            label="Select Course"
            rules={[{ required: true }]}
          >
            <Select placeholder="Select a course" onChange={handleCourseChange}>
              {coursesData?.courses.map((course) => (
                <Option key={course._id} value={course._id}>
                  {course.course_title}
                </Option>
              ))}
            </Select>
          </Form.Item>

          {/* Lesson Selection (Multiple Selection) */}
          {selectedCourse && (
            <Form.Item
              name="lessonIds"
              label="Select Lessons"
              rules={[{ required: true }]}
            >
              <Select
                mode="multiple"
                placeholder="Select lessons"
                value={selectedLessons}
                onChange={handleLessonChange}
              >
                {coursesData?.courses
                  .find((course) => course._id === selectedCourse)
                  ?.lessons.map((lesson) => (
                    <Option key={lesson._id} value={lesson._id}>
                      {lesson.title}
                    </Option>
                  ))}
              </Select>
            </Form.Item>
          )}

          {/* Duration (Conditional) */}
          <Form.Item shouldUpdate>
            {({ getFieldValue }) =>
              getFieldValue("accessType") === "Temporary" ? (
                <Form.Item
                  name="duration"
                  label="Duration (Days)"
                  rules={[{ required: true, type: "number", min: 1, max: 365 }]}
                >
                  <InputNumber />
                </Form.Item>
              ) : null
            }
          </Form.Item>

          {/* Submit Button */}
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={grantingAccess}>
              Grant Access
            </Button>
          </Form.Item>
        </Form>
      )}
    </Modal>
  );
};

export default GrantAccessModal;
