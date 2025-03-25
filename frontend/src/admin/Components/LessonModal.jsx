import React, { useState } from "react";
import { Modal, Form, Input, Upload, Button, Steps } from "antd";
import { UploadOutlined, PlusOutlined } from "@ant-design/icons";

const { Step } = Steps;

const LessonModal = ({ visible, onClose, onSave }) => {
  const [lessons, setLessons] = useState([
    { id: 1, title: "", video: null, duration: "", description: "" },
  ]);
  const [lessonForm] = Form.useForm();

  const addLesson = () => {
    setLessons([
      ...lessons,
      {
        id: lessons.length + 1,
        title: "",
        video: null,
        duration: "",
        description: "",
      },
    ]);
  };

  const handleLessonChange = (index, field, value) => {
    const updatedLessons = [...lessons];
    updatedLessons[index][field] = value;
    setLessons(updatedLessons);
  };

  const handleSave = () => {
    onSave(lessons);
    onClose();
  };

  return (
    <Modal title="Add Lessons" open={visible} onCancel={onClose} footer={null}>
      <Form layout="vertical" form={lessonForm}>
        <Steps direction="vertical" current={lessons.length - 1}>
          {lessons.map((lesson, index) => (
            <Step
              key={lesson.id}
              title={`Lesson ${lesson.id}`}
              description={
                <>
                  <Form.Item
                    label="Title"
                    rules={[
                      {
                        required: true,
                        message: "Please enter lesson title",
                      },
                    ]}
                  >
                    <Input
                      placeholder="Enter lesson title"
                      value={lesson.title}
                      onChange={(e) =>
                        handleLessonChange(index, "title", e.target.value)
                      }
                    />
                  </Form.Item>
                  <Form.Item label="Upload Video">
                    <Upload
                      beforeUpload={() => false}
                      onChange={(info) =>
                        handleLessonChange(index, "video", info.file)
                      }
                    >
                      <Button icon={<UploadOutlined />}>Upload Video</Button>
                    </Upload>
                  </Form.Item>
                  <Form.Item
                    label="Duration"
                    rules={[
                      {
                        required: true,
                        message: "Please enter lesson duration",
                      },
                    ]}
                  >
                    <Input
                      placeholder="Enter lesson duration"
                      value={lesson.duration}
                      onChange={(e) =>
                        handleLessonChange(index, "duration", e.target.value)
                      }
                    />
                  </Form.Item>
                  <Form.Item
                    label="Description"
                    rules={[
                      {
                        required: true,
                        message: "Please enter lesson description",
                      },
                    ]}
                  >
                    <Input.TextArea
                      placeholder="Enter lesson description"
                      value={lesson.description}
                      onChange={(e) =>
                        handleLessonChange(index, "description", e.target.value)
                      }
                    />
                  </Form.Item>
                </>
              }
            />
          ))}
        </Steps>
      </Form>
      <Button
        type="dashed"
        icon={<PlusOutlined />}
        onClick={addLesson}
        style={{ width: "100%", marginTop: 10 }}
      >
        Add Another Lesson
      </Button>
      <Button type="primary" onClick={handleSave} style={{ marginTop: 10 }}>
        Save Lessons
      </Button>
    </Modal>
  );
};

export default LessonModal;
