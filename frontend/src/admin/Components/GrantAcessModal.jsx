import React, { useEffect, useState } from "react";
import { Modal, Form, Select, InputNumber, Button, message, Spin } from "antd";
import {
  useGrantAccessMutation,
  useGetAllCoursesQuery,
  useGetAccessGrantedLessonsQuery,
} from "../../../../frontend/src/Slices/AdminApi";

const { Option } = Select;

const GrantAccessModal = ({ open, onCancel, user }) => {
  const [form] = Form.useForm();
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedLessons, setSelectedLessons] = useState([]);
  const [grantedLessonIds, setGrantedLessonIds] = useState([]);

  const { data: coursesData, isLoading: coursesLoading } =
    useGetAllCoursesQuery();
  const [grantAccess, { isLoading: grantingAccess }] = useGrantAccessMutation();

  const { data: grantedLessonsData, isLoading: grantedLessonsLoading } =
    useGetAccessGrantedLessonsQuery(
      { userId: user?._id, courseId: selectedCourse },
      { skip: !user || !selectedCourse }
    );

  useEffect(() => {
    if (user) {
      form.setFieldsValue({ userId: user._id });
    }
  }, [user, form]);

  useEffect(() => {
    if (!open) {
      form.resetFields();
    }
  }, [open]);

  useEffect(() => {
    if (grantedLessonsData?.accessRecord?.grantedLessons) {
      setGrantedLessonIds(
        grantedLessonsData.accessRecord.grantedLessons.map(
          (lesson) => lesson.lessonId
        )
      );
    }
  }, [grantedLessonsData]);

  const handleCourseChange = (courseId) => {
    setSelectedCourse(courseId);
    setSelectedLessons([]);
    setGrantedLessonIds([]); // Reset granted lessons when switching courses
    form.setFieldsValue({ lessonIds: [] });
  };

  const handleLessonChange = (lessonIds) => {
    setSelectedLessons(lessonIds);
  };

  const onFinish = async (values) => {
    try {
      const payload = {
        userId: values.userId,
        courseId: values.courseId,
        lessonIds: values.lessonIds,
        accessType: values.accessType,
        duration:
          values.accessType === "Temporary" ? values.duration : undefined,
      };

      await grantAccess(payload).unwrap();
      message.success("Access granted successfully!");
      form.resetFields();
      setSelectedCourse(null);
      setSelectedLessons([]);
      setGrantedLessonIds([]);
      onCancel(); // Close modal
    } catch (error) {
      console.error(error);
      message.error(error.data?.message || "Failed to grant access.");
    }
  };

  return (
    <Modal title="Grant Access" open={open} onCancel={() => {
      form.resetFields(); // optional here too
      onCancel();         // this closes the modal & resets `selectedUser`
    }} footer={null}>
      {coursesLoading || grantedLessonsLoading ? (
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

          <Form.Item
            name="accessType"
            label="Access Type"
            rules={[{ required: true }]}
          >
            <Select placeholder="Select access type">
              <Option value="Temporary">Temporary</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="courseId"
            label="Select Course"
            rules={[{ required: true }]}
          >
            <Select placeholder="Select a course" onChange={handleCourseChange}>
              {coursesData?.courses.map((course) => {
                // Only check if granted lessons data is loaded
                const allLessonsGranted = !grantedLessonsLoading && grantedLessonIds
                  ? course.lessons.every(lesson => grantedLessonIds.includes(lesson._id))
                  : false;

                return (
                  <Option
                    key={course._id}
                    value={course._id}
                    disabled={allLessonsGranted}
                  >
                    {course.course_title}
                    {allLessonsGranted && " (All Lessons Already Granted)"}
                  </Option>
                );
              })}
            </Select>
          </Form.Item>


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
                    <Option
                      key={lesson._id}
                      value={lesson._id}
                      disabled={grantedLessonIds.includes(lesson._id)}
                    >
                      {lesson.title || lesson._id}{" "}
                      {grantedLessonIds.includes(lesson._id) &&
                        "(Already Granted)"}
                    </Option>
                  ))}
              </Select>
            </Form.Item>
          )}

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

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={grantingAccess}
              style={{
                backgroundColor: "#006d75",
                borderColor: "#006d75",
              }}
            >
              Grant Access
            </Button>
          </Form.Item>
        </Form>
      )}
    </Modal>
  );
};

export default GrantAccessModal;
